# YPF OS 发布约定

完成用户要求的每次代码改动后，除非用户另有说明，运行 npm run build，检查改动并只提交本次任务的文件。构建通过后推送到 origin/master，让 GitHub Actions 自动发布。确认对应提交的部署成功，并在 https://githubypf.github.io/ 验证改动。不要强制推送或覆盖其他人的修改。
