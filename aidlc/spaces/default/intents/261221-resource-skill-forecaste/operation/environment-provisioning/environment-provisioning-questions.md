# Environment Provisioning Questions

## Q1. [Platform] Are the environments from the infrastructure design provisioned?

The infrastructure specifications for all five units say local only: one Next.js application and one Docker Compose PostgreSQL database. There is no staging or production environment.

A. Yes. The local environment is the provisioned environment. No AWS environment is created.
B. Provision AWS development, staging, and production environments now.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Yes. The local environment is the provisioned environment. No AWS environment is created.

## Q2. [Platform] Are VPCs, subnets, security groups, and network ACLs required?

The infrastructure specifications keep the application on localhost. There is no new ingress, VPC, or load balancer.

A. No. Networking stays on the local machine. PostgreSQL is reached on host port 5440.
B. Create a VPC with private subnets for the database.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. No. Networking stays on the local machine. PostgreSQL is reached on host port 5440.

## Q3. [Platform] Where should secrets be stored?

Delivery is manual and local. `SESSION_SECRET`, `DATABASE_URL`, and `GEMINI_API_KEY` stay in the local `.env` file. `.env` is gitignored.

A. Keep secrets in the local `.env` file. Do not add AWS Secrets Manager or Parameter Store.
B. Move secrets to AWS Secrets Manager.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Keep secrets in the local `.env` file. Do not add AWS Secrets Manager or Parameter Store.

## Q4. [Platform] Is cross-account or cross-VPC connectivity required?

There is one local application and one local database. Gemini is an outbound HTTPS call from that application.

A. No. There is no AWS account topology and no cross-VPC path.
B. Connect a staging VPC to a production VPC.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. No. There is no AWS account topology and no cross-VPC path.
