---
title: 从 Anaconda 全面迁移 uv：半年使用心得与踩坑清单
date: 2026-12-17
tags: [python, uv, tutorial, 环境管理]
categories: [blog, tutorial]
summary: 用了半年 uv 之后，我把 Anaconda 从主力机上彻底请出去了。这篇聊聊两者到底差在哪、命令怎么对照、深度学习场景怎么搭配，以及 Windows 下那些文档里不会写的坑。
---

事情是这样的。

半年前，我的主力机还是 Anaconda 的天下。base 环境里堆着不知道什么时候装进去的包，`conda list` 一拉拉到底，C 盘里躺着三四个各占好几 G 的环境，每次开 PyCharm 都要等它慢悠悠地索引。然后有一天我改一个老项目，`conda activate` 之后 import 直接报错，报错信息长得我都懒得看。

那一刻我就想，该换换了。

不是说 conda 不行，它当然行，科学计算那套依赖它处理得明明白白。但对我这种大部分时间在写 Python、偶尔碰深度学习的人来说，它太重了，重得像一个我只需要用三次的功能装了一整个全家桶。

然后我就换了 uv。

用了半年，现在 Anaconda 已经从我的主力机上彻底卸载。这篇就是把这半年攒下的心得和踩过的坑一次掏出来，如果你也在考虑迁移，希望这篇能帮你少走点弯路。

先说 uv 是个啥。

它是 Astral 出的那个 Rust 写的 Python 包管理器，对，就是做 ruff 那帮人。它干的活跟 pip + virtualenv + pip-tools + pyenv 这一家四口差不多，但快得离谱。快到什么程度呢，装同样一套依赖，conda 要泡杯茶的功夫，uv 基本上是你刚按下回车抬头它就完了。

为啥这么快，核心是它有全局缓存加硬链接。同一个包装过一次，下一个项目直接从缓存硬链接过去，不重新下载也不重新解压。你在磁盘上看到的可能是十个项目各有一份 numpy，但底层其实是同一份文件。这也是为什么用 uv 之后磁盘占用反而变小的原因，这个后面细说。

### 迁移步骤

真要动手迁，照下面五步走就行。

### 第 1 步，装 uv

```bash
# Windows PowerShell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

装完 `uv --version` 能出版本号就是成功。

### 第 2 步，读懂两者的核心区别

| 对比项 | Anaconda / conda | uv |
|---|---|---|
| 语言与架构 | Python，重 | Rust 单二进制，轻 |
| 安装体积 | 好几个 GB 起步 | 一个 exe，几十 MB |
| 环境存放 | 集中在 envs 目录 | 各项目内 `.venv` |
| 依赖解析 | 慢，偶尔解到天荒地老 | 极快，Rust 并发解析 |
| 锁文件 | environment.yml（不精确） | uv.lock（全锁定，含哈希） |
| Python 版本管理 | conda 装 | uv python install 3.12 |
| 深度学习 CUDA 支持 | 强项，能装 CUDA 运行时 | 弱项，PyTorch GPU 要另想办法 |
| 磁盘占用 | 每个环境独立，重复包多 | 全局缓存硬链接，省很多 |
| 生态兼容 | conda 生态 | PyPI 生态，pip 的替代品 |

这里面最值得展开讲的是锁文件。conda 的 environment.yml 其实不锁版本，你写 numpy 就装最新，写 1.26 才会装 1.26。而 uv.lock 是把整个依赖树每个包的具体版本和哈希全部锁死，同事拿到你的项目，`uv sync` 一下，装出来的环境跟你一字不差。这个事情在 conda 时代要靠 pip freeze 手动导出再手动维护，基本没人坚持得下来。

### 第 3 步，背下常用命令对照表

迁移最大的门槛就是肌肉记忆，我把常用的对照都整理在这了。

| 你想干啥 | conda 的做法 | uv 的做法 |
|---|---|---|
| 新建环境 | conda create -n myenv python=3.12 | uv venv（项目内建 .venv） |
| 激活环境 | conda activate myenv | .venv\Scripts\activate（Win） |
| 装包 | conda install numpy | uv add numpy |
| 装当前项目全部依赖 | conda env create -f environment.yml | uv sync |
| 删环境 | conda env remove -n myenv | 删掉 .venv 文件夹即可 |
| 列出环境 | conda env list | 看各项目目录下的 .venv |
| 装 Python | conda install python=3.12 | uv python install 3.12 |
| 运行脚本 | python train.py | uv run train.py |
| 临时跑个工具 | pipx install ruff | uvx ruff |
| 导出依赖 | pip freeze > requirements.txt | uv.lock 自动维护，不用导 |

几个点说一下。

`uv run` 是我最推荐养成习惯的命令，它会在跑之前自动确认虚拟环境存在、依赖跟锁文件一致，不一致就自动同步。也就是说你可以完全不手动激活环境，项目里直接 `uv run python train.py`，它自己把一切收拾好。我自己用了半年，现在基本已经不 `activate` 了。

`uvx` 对应的是 pipx，跑一次性工具特别爽。`uvx ruff check .` 直接跑，不污染任何环境，工具用完即走。

### 第 4 步，套用我现在的完整工作流

聊完命令说说我实际的日常工作流，分三种场景。

**新项目**。流程是三步，`uv init` 生成 pyproject.toml，然后 `uv add fastapi uvicorn` 装依赖，跑起来用 `uv run`。没有 activate，没有 envs 目录，所有东西都在项目文件夹里，删项目就是删文件夹，干干净净。

**接手老项目**。老项目一般只有 requirements.txt，uv 直接兼容，`uv add -r requirements.txt` 一把梭，它会自动解析并生成 uv.lock。之后这个项目就正式归 uv 管了。

**全局工具**。以前用 pipx 装的那些 CLI 工具，现在全部 `uv tool install`，效果一样，速度更快。

### 第 5 步，深度学习场景让 conda 和 uv 搭档

这块是很多人迁移时最纠结的，我一开始也在这卡住了。

问题在于 PyTorch 的 GPU 版。它的 CUDA 运行时依赖，conda 能直接装进环境里，uv 走的是 PyPI 生态，PyPI 上的 torch GPU 版要配合系统层面的 CUDA。Windows 上折腾 CUDA 又是出了名的容易翻车。

所以我现在的方案是，深度学习项目继续用 conda 管 CUDA 环境，其余一切用 uv。具体分工是这样的。

conda 只干一件事，创建带 CUDA 的 PyTorch 环境，装完基本不再动它。业务代码和其余依赖全部走 uv，训练脚本里 import 的 torch 来自 conda 环境，其他包来自 uv 环境，两个环境通过路径组合起来用。听着有点绕，但实际操作就是先把 conda 环境激活，再用 `uv run --no-sync` 跑脚本，避免 uv 把 conda 装的 torch 给覆盖掉。

如果你的项目只跑 CPU 版，或者你用的本来就是 PyPI 上带 bundled CUDA 的 torch 版本，那完全可以全 uv，不用碰 conda。我大概六成的项目现在就是纯 uv 的。

### Windows 专属的坑，都是我踩过的

这部分是我最想写的，因为 uv 的文档对 Windows 着墨不多，而这些坑我全踩过。

## 注意事项与常见排坑

以下把正文里散落的 Windows 坑集中整理，方便迁移时逐条对照排查。

**坑一，PowerShell 执行策略**。激活虚拟环境时报错"禁止运行脚本"。这是 Windows 默认策略限制的，解决方法是管理员 PowerShell 里执行 `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`，一劳永逸。

**坑二，路径长度**。深层项目路径加长包名，pip 时代的老问题 uv 也偶发。把项目放浅一点，别套七八层文件夹。

**坑三，缓存迁移**。uv 默认缓存放在 C 盘用户目录，缓存会越滚越大。用 `uv cache dir` 看位置，设置 `UV_CACHE_DIR` 环境变量挪到 D 盘。挪完记得 `uv cache prune` 清一次旧缓存。

**坑四，国内镜像**。uv 支持 pip 同款镜像配置，在 pyproject.toml 里加 `[[tool.uv.index]]` 指向清华或阿里镜像源，速度能从几十 KB/s 飙到几百 MB/s。这个强烈建议一开始就配好。

**坑五，多人协作的 Python 版本**。uv.lock 锁依赖但不锁 Python 小版本，团队里一个 3.12.1 一个 3.12.7 偶尔会出诡异问题。项目里加个 `.python-version` 文件写清楚版本号，uv 会自动用它。

**坑六，PyCharm 用户注意**。PyCharm 对 uv 的原生支持还一般，新建项目后手动把解释器指向项目 `.venv\Scripts\python.exe` 即可，别用 PyCharm 自带的虚拟环境创建，那会绕开 uv 生成的锁文件。

### 半年下来，我的结论

说实话我也不知道 uv 最终会不会成为所有人的标配，我自己也有一些不成熟的经验，但这半年的体感是明确的。

轻，快，省磁盘，锁文件让协作不再玄学。Python 版本管理它顺手接管了，pipx 的活它也干了，ruff 那个团队做工具的品味我是真的信。

要说缺点，GPU 深度学习生态这块目前确实还是 conda 更省心，另外就是它太年轻了，某些冷门包的兼容性偶尔会有小惊喜，遇到了基本靠升级 uv 版本解决。

我的建议是，新项目直接 uv 起步，老项目遇到要动的时候顺手迁移，深度学习项目保留 conda 管 CUDA。不用搞什么一刀切，工具是拿来用的，不是拿来站队的。

如果这篇对你有点用，可以收藏一下，迁移的时候照着命令对照表一步步来就行。踩到什么新坑，也欢迎来我 GitHub 找我聊聊。

以上，感谢你看完，我们下次见。
