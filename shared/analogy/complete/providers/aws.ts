import { Provider, ResourceState } from "../interfaces";

const API_BASE = "https://ec2.amazonaws.com";

export const awsProvider: Provider = {
  name: "aws",
  resources: {
    instance: {
      plan(c) {
        return `+ aws_instance "${c.name}" (${c.instanceType}, ami: ${c.ami}, region: ${c.region})`;
      },
      async apply(c): Promise<ResourceState> {
        const res = await fetch(`${API_BASE}/instances`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${c.token}`,
          },
          body: JSON.stringify({
            ImageId: c.ami,
            InstanceType: c.instanceType,
            KeyName: c.keyName,
            SecurityGroupIds: c.securityGroups,
          }),
        });
        const data = await res.json();
        return { id: data.InstanceId, status: "running", publicIp: data.PublicIp };
      },
      async destroy(id) {
        await fetch(`${API_BASE}/instances/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${process.env.AWS_TOKEN}` },
        });
      },
    },

    s3_bucket: {
      plan(c) {
        return `+ aws_s3_bucket "${c.name}" (region: ${c.region}, versioning: ${c.versioning})`;
      },
      async apply(c): Promise<ResourceState> {
        const res = await fetch(`https://s3.amazonaws.com/${c.name}`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${c.token}` },
          body: JSON.stringify({
            Versioning: c.versioning,
            ACL: c.acl || "private",
          }),
        });
        const data = await res.json();
        return { id: c.name, status: "available", arn: data.Arn };
      },
      async destroy(id) {
        await fetch(`https://s3.amazonaws.com/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${process.env.AWS_TOKEN}` },
        });
      },
    },

    lambda_function: {
      plan(c) {
        return `+ aws_lambda_function "${c.name}" (runtime: ${c.runtime}, memory: ${c.memory}MB)`;
      },
      async apply(c): Promise<ResourceState> {
        const res = await fetch(`https://lambda.amazonaws.com/functions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${c.token}`,
          },
          body: JSON.stringify({
            FunctionName: c.name,
            Runtime: c.runtime,
            MemorySize: c.memory,
            Handler: c.handler,
            Code: { ZipFile: c.code },
          }),
        });
        const data = await res.json();
        return { id: data.FunctionName, status: "active", arn: data.FunctionArn };
      },
      async destroy(id) {
        await fetch(`https://lambda.amazonaws.com/functions/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${process.env.AWS_TOKEN}` },
        });
      },
    },
  },
};
