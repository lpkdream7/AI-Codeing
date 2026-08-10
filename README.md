# AI-Codeing

这个仓库按功能划分为两个独立目录，每个目录都有自己的源码、运行说明和部署配置。

## 项目目录

| 目录 | 功能 | 服务端口 |
| --- | --- | --- |
| [`today-list/`](today-list/) | 今日清单：支持账户、多端同步和自托管的中文待办应用 | 80 / 443 |
| [`creator-suite/`](creator-suite/) | Dockerfile、Docker Compose 和 Kubernetes YAML 创建器 | 8080 / 8090 / 8091 |

## 今日清单

```bash
cd today-list
npm install
npm run dev
```

腾讯云自托管：

```bash
sudo bash today-list/deploy/start.sh
```

## 容器配置工具箱

```bash
cd creator-suite
docker compose up -d --build
```

具体功能和部署说明请查看各目录中的 `README.md`。

