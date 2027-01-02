---
layout: post
title: "代码 push 上去之后，到底发生了什么"
date: 2027-01-03
categories: blog
tags: github-actions, CI, 自动化
summary: "朋友学完 git 之后的自然追问，push 敲完然后呢。这篇拆一份真实的 workflow 逐行讲，从触发条件到四个步骤，再讲我前几天刚撞上的那次红叉假警报，CI 失败先看日志，别看红叉。"
lang: zh
---

> English version below. 英文版在后面。

事情是这样的。

前天写了篇 git 常用操作，发出去之后又有朋友来问，问题很具体，git push 敲完，进度条走完，屏幕上蹦出几行他看不懂的东西，然后呢。

我说是啊，然后呢。代码 push 上去之后到底发生了什么，大多数人用了很多年 git 都没往这层看过一眼。

巧了，这层我最近天天在打交道。你这个网站看到的每一篇博客，都不是我手动挂上去的，是我 push 之后，一个机器人自己搬上去的。这篇就讲这个机器人，GitHub Actions。

先建立一个直觉。

你的 GitHub 仓库里可以藏一个机器人。它在云端有一台自己的电脑，你每次 push 代码，GitHub 就把仓库最新代码放到这台电脑上，然后照着你写好的一份说明书，一步一步替你干活。干完了它就下班，等下一次 push 再被叫醒。

这份说明书放在仓库的 .github/workflows 文件夹里，是个 YAML 文件。GitHub 管它叫 workflow，一个仓库可以放好几个。

我的网站用的是这一份，逐段拆给你看。

开头几行是登记信息。name 是这个流程的名字，之后在网页的 Actions 标签页里看到的就是它。on: push: branches: master，这句是触发条件，意思是只要有人往 master 分支 push 代码，就开跑。另外还有一行 workflow_dispatch，是给我留的手动按钮，不改代码也能点一下让它跑。

再往下是 permissions，声明这个机器人要什么权限。读仓库内容、写 Pages、要一个身份令牌，三条。这是 Actions 设计里我很喜欢的一点，权限是要申请的，不写明就没有，跟我写 sling 时那套权限分层的思路一模一样，给智能体或者机器人开权限，默认就该是最小集。

然后是 concurrency，并发控制。它的意思是同名的流程同时只会跑一个，后到的排队，别把我网站同时部署两次。这个字段很多人不知道，但真撞上「两次 push 打架」的坑之后就会回来补它。

重点是 jobs 这一段。

runs-on: ubuntu-latest，刚才说的那台云端电脑，是 GitHub 免费借你的一个 Ubuntu 虚拟机。steps 是它要依次执行的步骤，我的流程里就四步。

第一步 Checkout，把仓库代码拉到这台虚拟机上。checkout@v4 那个 @v4 是版本号，这些步骤都是别人写好发布的现成模块，叫 action，你只管声明用哪个版本。

第二步 Setup Pages，配置 Pages 环境。

第三步 Upload，把仓库里 site 文件夹整个打成压缩包传上去。path: ./site 就是我指定的地方，整个网站的本体都在这个文件夹里。

第四步 Deploy，把刚传的压缩包真正发布到线上。这步跑完，你的网站就更新了。四步，从代码到线上，没有一步需要我动手。

看完这个，回头看那几行你 push 之后蹦出来的东西，就没那么神秘了。那是在告诉你，机器人开跑了，编号多少，哪一步在执行，花了多少秒。

去仓库顶上的 Actions 标签页，你能看到每一次运行的完整记录，每个步骤的日志，逐行，谁跑了多久，失败在哪一步，一清二楚。

说到失败，讲讲我前几天刚撞上的一个。

那天 push 完，Actions 页面顶上一个红叉。我点进去，日志里一句 No artifacts named github-pages，意思是它没找到要部署的那个压缩包。我心里咯噔一下，以为自己把部署配置改坏了，翻回去检查 yml，一行没动过。再看运行历史，上一次跑同样代码的那条，绿的。

这种时候基本可以断定不是你的问题。那是个偶发的竞态，两次运行抢同一个位置，先到的把自己要的东西拿走了，后到的扑了个空。处理方式简单到不值一提，Re-run 一下，绿了。

这事我专门记下来，是因为它教会我一件比学任何命令都重要的事，CI 失败，先看日志，别看红叉。红叉只告诉你失败了，日志才告诉你为什么。是配错了、代码有 bug、还是运气不好，日志里都有，红叉里没有。

还有几个新手常见的问题，一并说了。

为什么我的 workflow 死活不跑。九成是 on 那段写错了，branches 拼错、缩进不对，YAML 对缩进是零容忍的。还有一成，是 workflow 文件本身要先 push 一次，机器人才知道它的存在，你新写一份文件在同一次 push 里它是不跑的，这是新手最容易懵的一点。

要不要花钱。公开仓库免费，私有仓库每月有免费额度，个人项目的量级用不完。我这张跑一次几十秒的部署单，跑了快一年，账单是零。

和本地跑脚本比，好处在哪。答案就四个字，环境干净。虚拟机每次都是全新的，你昨天装的什么东西不会污染今天的结果，这在测试的时候尤其值钱。我后来才明白那些开源项目 README 上的绿色对勾是什么，就是每次 push 的时候机器人替你把测试全跑了一遍，全绿，才敢挂那个标。

好了，这篇就把说明书、触发条件、四个步骤和一次红叉讲完了。

最后说点虚的。

我发现人们对「自动化」有一种奇怪的恐惧，觉得要先学一整套 DevOps 才配碰 CI。其实不是，你今天就可以给仓库放一份十行的 workflow，让它在每次 push 后替你跑一遍脚本，echo 个 hello world 也行。机器人在云端干活的那个瞬间，你会理解 push 之后那几行日志原本是在说什么。

对了，顺手把你已经会的串起来。Linux 命令是原料，git 是搬运，Actions 是流水线，三篇连起来，一个个人项目从零到自动发布的全链路就齐了。这篇里的 yml，加上前面两篇的命令，就是你现在看得到的这个网站的全部基建。

以上，既然看到这里了，如果这篇对你有点用，欢迎去给 sling 点个 star，github.com/lywlywlywlywlyw/sling，它的 CI 也是照这篇的思路配的。

要是你也有过被红叉吓到的时刻，把这篇转给那个还在等绿点的朋友吧。

我们，下篇再见。

---

## English Version

Here's how it went.

The day before yesterday I published a post on everyday git, and afterwards another friend came asking with a very specific question: after you finish typing git push, the progress bar fills up, a few lines of something you can't parse scroll by, and then what?

I said, right — then what. What actually happens after you push code is a layer most people never look at, even after years of using git.

Fittingly, this layer is what I've been dealing with daily lately. Every post you read on this site wasn't put up by hand. I push, and a bot moves it up for me. This piece is about that bot: GitHub Actions.

First, build an intuition.

Your GitHub repository can hide a robot inside it. It has its own computer in the cloud. Every time you push code, GitHub puts the latest code onto that machine and follows an instruction sheet you wrote, doing the work for you, step by step. When it's done, it clocks out and waits for the next push to wake it up.

The instruction sheet lives in a folder in your repo called .github/workflows, written as a YAML file. GitHub calls it a workflow, and one repo can hold several.

Here's the one my site uses, taken apart section by section.

The first few lines are registration info. name is the display name of this pipeline — it's what you'll see in the Actions tab of the repo. on: push: branches: master is the trigger: whenever someone pushes code to the master branch, it starts. There's also a line, workflow_dispatch, which keeps a manual button for me — I can trigger a run without changing any code.

Further down is permissions, declaring what the robot is allowed to do: read the repo contents, write Pages, and fetch an identity token — three items. This is one of my favorite parts of the Actions design: permissions must be requested; if you don't spell them out, you don't get them. It's exactly the idea behind the permission tiers I built into sling — when you grant an agent or a bot access, the default should be the minimum set.

Then concurrency, controlling parallel runs. It means only one run of a pipeline with the same name goes at a time; later ones queue up, so my site never gets deployed twice at once. Not many people know this field, but once you hit the "two pushes fighting each other" pit, you'll come back and add it.

The important part is the jobs section.

runs-on: ubuntu-latest is that cloud computer I mentioned — an Ubuntu virtual machine GitHub lends you for free. steps are what it executes in order, and my pipeline has just four.

Step one, Checkout, pulls the repository's code onto the virtual machine. The @v4 in checkout@v4 is a version number. These steps are ready-made modules others have published, called actions; you just declare which version to use.

Step two, Setup Pages, configures the Pages environment.

Step three, Upload, packs the whole site folder of the repo into an archive and uploads it. path: ./site is the folder I designated — the entire body of the website lives there.

Step four, Deploy, actually publishes the uploaded archive to the web. When this step finishes, your site is updated. Four steps from code to production, none of them requiring my hands.

With that picture in mind, those lines that scroll by after you push stop being mysterious. They're telling you the bot has started, what its run number is, which step is executing, and how many seconds it took.

Open the Actions tab at the top of the repo and you can see the complete record of every run — logs for every step, line by line, who took how long, and exactly which step failed.

Speaking of failure, let me tell you about one I hit a few days ago.

That day, right after a push, a red cross appeared at the top of the Actions page. I clicked in, and the log said one line: No artifacts named github-pages — meaning it couldn't find the archive to deploy. My heart sank; I thought I'd broken the deploy config. I went back to check the yml — not a single line touched. Then I looked at the run history: the previous run, on the same code, was green.

At that point you can be fairly sure it's not your fault. It was an occasional race condition: two runs grabbing the same slot, the first taking what it needed, the second finding the shelf empty. The fix was too simple to be worth describing — hit Re-run, and it went green.

I'm recording this episode deliberately, because it taught me something more valuable than any command: when CI fails, read the log first, not the red cross. The cross only tells you it failed; the log tells you why. Misconfiguration, a code bug, or plain bad luck — the log has all of it. The cross has none of it.

A few more beginner questions, answered while we're here.

Why won't my workflow run at all? Nine times out of ten something's wrong in the on section — branches misspelled, indentation off. YAML has zero tolerance for indentation. The remaining one-in-ten: a brand-new workflow file has to be pushed once before the bot knows it exists. It will not fire on the very push that introduces the file — the point that confuses beginners most.

Does it cost money? Public repos are free; private repos get a monthly free quota, more than a personal project will ever use. This deployment of mine, a few dozen seconds per run, has been going for close to a year, and the bill is zero.

Compared to running scripts locally, what's the advantage? The answer is four characters: clean environment. The virtual machine is brand new every run — whatever you installed yesterday can't pollute today's results, which is especially valuable for testing. That's when I finally understood what the green checkmarks on open-source READMEs are: on every push, the bot runs the whole test suite, and only when it's all green does the badge deserve to stay.

That's it. This piece covered the instruction sheet, the trigger, the four steps, and one red cross.

As usual, a few abstract words to close.

I've noticed a strange fear of automation — people assume you must learn a whole DevOps curriculum before you're allowed to touch CI. You don't. Today you can drop a ten-line workflow into a repo and have it run a script after every push — echoing hello world counts. The moment you watch the robot work in the cloud, you'll understand what those lines after push were saying all along.

By the way, let's connect what you already know. Linux commands are the raw material, git is the transport, Actions is the pipeline. String the three posts together and you have the full path of a personal project from zero to automated publishing. The yml in this piece, plus the commands from the previous two, are the entire infrastructure behind the site you're reading right now.

That's all. Since you've read this far, if the piece helped, go give sling a star: github.com/lywlywlywlywlyw/sling — its CI was configured exactly on the ideas in this piece.

If you've ever been scared by a red cross too, send this to the friend still waiting for the green dot.

See you in the next one.
