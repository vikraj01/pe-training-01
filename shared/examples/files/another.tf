resource "local_file" "foo" {
  content  = "foo!"
  filename = "${path.module}/foo.b"
#   lifecycle {
#     prevent_destroy = true
#   }
}

# resource "local_file" "boo" {
#   content = "boo!"
#   filename = "${path.module}/boo.bar"
# }