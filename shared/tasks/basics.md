# Basics Tasks

Use `examples/files` as your starting point. No cloud accounts needed — everything runs locally.

## Task 1: Variables

Using `examples/files` as reference, create a config that:
- Takes a variable `filename` of type `string`
- Takes a variable `content` of type `string`
- Creates a `local_file` using those variables instead of hardcoded values
- Apply with: `terraform apply -var="filename=hello.txt" -var="content=hi there"`
- Apply again with different values — what happens to the old file?

---

## Task 2: Outputs

Using your Task 1 config:
- Add an output `file_path` that shows the full path of the created file
- Add an output `content_length` that shows the length of the content using `length()`
- After apply, run `terraform output` — what do you see?
- Run `terraform output file_path` — what's the difference?

---

## Task 3: Locals

Using your Task 1 config:
- Add a `locals` block that creates a value `full_filename` by joining the filename with a prefix: `"terraform-${var.filename}"`
- Use `local.full_filename` in the resource instead of `var.filename`
- Apply and check what file gets created

---

## Task 4: Types

Create a new config that:
- Takes a variable `files` of type `map(string)` where the key is the filename and the value is the content
- Set a default value: `{ "a.txt" = "hello", "b.txt" = "world" }`
- Create files using `for_each` on the variable
- Apply and check that both files are created
- Add a third file to the default and apply again — what does Terraform do?
