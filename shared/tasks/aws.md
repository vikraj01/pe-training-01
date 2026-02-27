# AWS Tasks

## Task 1: Create 2 IAM Users

- Create 2 IAM users with names `intern-1` and `intern-2`
- Output both user names and ARNs
- Docs: search for `aws_iam_user` on registry.terraform.io

---

## Task 2: S3 Static Website

- Same as `examples/s3-static-website` — deploy it as-is to your AWS account
- Change the `index.html` content to something of your own
- Apply and open the website endpoint URL in your browser

---

## Task 3: Deploy an EC2 Instance

- Same as `examples/ec2-deployment` — deploy it as-is to your AWS account
- Apply and open the public IP in your browser to see the nginx page
- Run `terraform destroy` when done

---

## Task 4: Create a Secret in Secrets Manager

- Create a secret called `my-app-secret`
- Set the secret value to `{"username":"admin","password":"supersecret"}`
- Output the secret name and ARN
- Docs: search for `aws_secretsmanager_secret` and `aws_secretsmanager_secret_version` on registry.terraform.io
