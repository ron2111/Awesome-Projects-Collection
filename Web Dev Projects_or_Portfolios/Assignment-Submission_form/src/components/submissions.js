import React, { useState, useEffect } from 'react'
import "./submissions.css"
import { app, storage, db } from "../firebase-config"
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, setDoc, getDocs, collection } from "firebase/firestore";

function getAssignmentUrl(value) {
    try {
        const url = new URL(value);
        return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
    } catch {
        return null;
    }
}

export default function Submissions() {

    const [Submissions, setSubmissions] = useState([])

    // to fetch all the submissions from the firestore
    useEffect(() => {
        const fetchUsers = async () => {
          const SubmissionCollection = await getDocs(collection(db, "submissions"));
          setSubmissions(SubmissionCollection.docs.map(doc => {
            return doc.data()
          }))
          console.log(SubmissionCollection);
        }
        fetchUsers()
      }, [])


    return (
        <div className="Submissions-body">
            <h3 className="heading">All Submissions</h3>
            {
               Submissions.map((item) => {
                   const assignmentUrl = getAssignmentUrl(item.Assignment);
                   return (
                       <div className="collection" key={item.number}>
                           <h6><span className="sub">Name:</span> {item.CandidateName}</h6>
                           <h6><span className="sub">Email:</span> {item.Email}</h6>
                           <h6><span className="sub">Mobile Number:</span> {item.MobileNumber}</h6>
                           <h6><span className="sub">College:</span> {item.College}</h6>
                           <h6><span className="sub">Track:</span> {item.Track}</h6>
                           <h6><span className="sub">Assignment Link:</span> {assignmentUrl ? <a href={assignmentUrl} target="_blank" rel="noopener noreferrer">Open Assignment</a> : "Unavailable"}</h6>
                       </div>
                   )
               })
            }
        </div>
    )
}