# Cloud File Storage & Sharing - Demo

This project is a demo cloud-based file storage and sharing system.
It includes:
- Backend: Node.js + Express (uploads to AWS S3, metadata in DynamoDB)
- Frontend: React (simple UI for register/login/upload/list/share)
- Dockerized for easy local testing and deployment

## Quick start (local with Docker Compose)

1. Create AWS resources:
   - S3 bucket
   - DynamoDB tables: `Users` (PK: userId), `Files` (PK: fileId) and a GSI on `ownerId` named `ownerId-index`.

2. Copy `.env.example` to `.env` and fill AWS credentials and names.

3. Build and run:
```bash
docker compose up --build
```

4. Open frontend at: http://localhost:3000
   Backend API: http://localhost:4000/api

## Notes
- For production on EC2, assign an IAM role to the instance with appropriate S3/DynamoDB permissions instead of embedding keys.
- The frontend React app is minimal and intended for demonstration. Replace with your polished UI for capstone submission.
- The DynamoDB table design assumes `Files` has a GSI `ownerId-index`. Alternatively, change `my` API to scan with caution for large data.

