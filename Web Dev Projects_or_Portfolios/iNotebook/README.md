# iNotebook

The backend requires a private `JWT_SECRET` environment variable for signing and verifying sessions. Use a newly generated high-entropy value. This change requires users with tokens signed by the previous key to sign in again.
