# 容器配置工具箱

三个无需后端、无需登录的本地优先 Web 工具：

- Dockerfile 创建器：`http://服务器IP:8080`
- Docker Compose YAML 创建器：`http://服务器IP:8090`
- Kubernetes YAML 创建器：`http://服务器IP:8091`

## 启动

```bash
cd creator-suite
docker compose up -d --build
```

检查状态：

```bash
docker compose ps
```

三个应用仅在浏览器内生成文本，不会上传或保存用户输入。

