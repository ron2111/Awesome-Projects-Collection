var jwt = require("jsonwebtoken");

const { jwtSecret } = require("../config");

const fetchUsers = (req, res, next) => {
  // Get the user from the JWT token and the add the userId to the req object
  const token = req.header("auth-token");
  if (!token) {
    return res
      .status(401)
      .send({ error: "Please authenticate using a valid token" });
  }
  try {
    const data = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
    if (!data.user || typeof data.user.id !== "string") {
      return res.status(401).send({ error: "Please authenticate using a valid token" });
    }
    req.user = data.user;
  } catch (error) {
    return res.status(401).send({ error: "Please authenticate using a valid token" });
  }
  next();
};

module.exports = fetchUsers;
