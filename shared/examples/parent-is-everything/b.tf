resource "local_file" "loo" {
  content  = "loo!"
  filename = "${path.module}/loo.bar"
}