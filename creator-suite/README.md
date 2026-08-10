# 容器配置工具箱

两个无需后端、无需登录的本地优先 Web 工具：

- Dockerfile 创建器：`http://服务器IP:8080`
- Docker Compose YAML 创建器：`http://服务器IP:8090`

## 启动

```bash
cd creator-suite
docker compose up -d --build
```

检查状态：

```bash
docker compose ps
```

两个应用仅在浏览器内生成文本，不会上传或保存用户输入。

