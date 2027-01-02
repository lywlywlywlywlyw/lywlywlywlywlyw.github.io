---
layout: post
title: "git 常用操作"
date: 2027-01-02
categories: blog
tags: git, github, 命令行
summary: "上一篇写了 Linux 命令，朋友追问 git。这篇把 git 的日常操作按你实际会踩到的顺序铺开，从配身份到 revert，从 stash 到 reflog，二十来个命令，每条都是踩过坑之后的版本。"
lang: zh
---

> English version below. 英文版在后面。

事情是这样的。

昨天写了篇 Linux 基础命令清单，发出去之后有个朋友在后台问我，命令会了，那 git 呢。

他说得对，git 才是真正的重灾区。

而且写 git 我是有私心的。前几天我刚刚亲身经历了一场 git 救援，把仓库里五条「查无此人的提交」用 filter-branch 重写历史找回来，那篇《我的开源项目里，有几个查无此人的提交》写的就是这事。写完那篇我就发现，git 的日常操作和 git 的救命操作，中间差着一整个认知断层，值得单独铺开讲一次。

老规矩，不按手册顺序，按「你实际会踩到的顺序」来。每条都给能直接复制的命令。

第一步，让 git 知道你是谁。

装完 git 第一件事不是 clone，是配身份。git config --global user.name 你的名字，git config --global user.email 你的邮箱。这两行决定了你以后每一条提交署的是谁的名。

我把这条放最前面是有血的教训的。上一篇那个灰色小人的故事，祸根就是邮箱。这里再补一句上篇没说的，如果你有多个邮箱（学校的、公司的、私人的），别纠结用哪个，全都去 GitHub 设置里绑上，一劳永逸。

然后是每天都在用的主循环。

git clone 仓库地址，把远端整个拉下来。git status，看当前是什么状态，哪些文件改了、哪些还没暂存，我一天要敲几十次，对仓库状态有任何疑问，先 status 一下。git add 文件名 把改动放进暂存区，git add . 全部放进去。git commit -m "说明"，把暂存区的内容打包成一条提交。git push，推上云端。

这五条是一个循环，clone 或者 pull 下来，改，add，commit，push。我上一篇说的「命令行的肌肉记忆」，git 这边就是这五条。

说到 pull，补一句。git pull 是「把远端新的拉下来合并」，多台电脑写同一份代码，每次开工前先 pull，能少掉一半莫名其妙的冲突。

然后是看历史。

git log 看提交历史，一行一条。git log --oneline 紧凑版，只显示标题，我基本只用这个。git show 提交号 看某条提交具体改了什么。git diff 看工作区还没提交的改动，commit 之前 diff 一眼，是避免把调试代码推上线的最后防线。

分支，git 的核心玩法，但日常用其实很简单。

git branch 看有哪些分支，git branch 名字 建一个新分支，git switch 名字（或者老一点的写法 git checkout 名字）切过去。git switch -c 名字，建分支并直接切过去，一步到位。

什么场景用分支呢。你要动手改一个大东西，怕改砸了影响能用的版本，开个分支在里面折腾，折腾好了 git merge 名字 合回主分支，没折腾好直接删掉分支，主分支毫发无损。

git branch -d 名字 删分支，git merge 名字 合并分支。合并时两个人改了同一个地方，git 会让你手动解决冲突，把 <<<<<<< 那几行标记删掉留下正确的代码，再 add、commit。第一次见冲突会慌，见三次就麻木了，这是必经之路。

撤销，这是 git 最值钱也最容易吓到人的部分。

改坏了还没 add，git checkout -- 文件名（新写法 git restore 文件名），工作区恢复原样。

已经 add 还没 commit，git restore --staged 文件名，把它从暂存区拿回来。

已经 commit 还没 push，git reset --soft HEAD^，撤回这条提交，代码还在。

已经 push 了想撤，git revert 提交号，它会生成一条「反向提交」把改动抵消掉。重点来了，已经推到远端的提交，永远用 revert 而不是 reset。revert 是加一条新记录抵消它，历史是往前走的；reset 是把历史抹掉，一抹远端就和本地分叉了，就得 force push，就得面对所有 clone 过这份代码的人的怒火。

我在 UNLINKED 那篇里 force push 过一次，那是因为重写了邮箱这种不得不整条重写的场景。日常撤销，revert，没有商量。

然后是救命三件套。

git stash，手头改了一半，突然要切分支修个急事，又不想提交半成品，git stash 把改动暂时收进抽屉，修完急事回来 git stash pop，改动原样还给你。

git reflog，所有 HEAD 移动过的位置全都有记录，包括被你 reset 掉的提交。git 里几乎没有真正丢失的东西，你以为删掉的提交，reflog 里都能找到它的提交号，git reset --hard 那个号 就能回去。我第一次知道这个命令的时候，整个人是震惊的，之前那些以为丢了的代码原来都在。

.gitignore，写在这个文件里的路径，git 会当它不存在。日志、构建产物、.env 这种带密钥的，统统写进去。而且要在第一次 commit 之前就写，因为已经提交过的文件，gitignore 管不了，得先 git rm --cached 文件名 把它从追踪里摘掉。顺序错了再补，会多很多麻烦。

最后是两个 config 层面的小设置。

git config --global init.defaultBranch main，新仓库默认分支叫 main，别再让 master 和 main 混着用。git config --global pull.rebase true 或者 false，看你团队习惯，配置了 pull 就不会每次都警告你。

好了，数了数，又二十来个。

最后照例说点虚的。

我发现 git 和上一篇的 Linux 命令有个本质区别。Linux 命令学不会，大不了查手册，而 git 学不会的代价，是你的代码历史变成一团浆糊，谁也说不清哪次改动是谁干的、能不能撤、敢不敢撤。

我之前一直觉得 git 难，是因为它把两件事缝在一起了。一层是「记录改动」，很简单，add 和 commit 而已；另一层是「多人协作下的分支与远端」，这才是一切恐惧的来源。分开了看，每一层都不难，合在一起背，当然乱。

所以别背。把 add/commit/push 这五条循环敲熟，其他的，等真的遇到那个场景再回来查这篇。git 这个东西，用到什么查什么，一个月就全齐了。

以上，既然看到这里了，如果这篇对你有点用，欢迎去给 sling 点个 star，github.com/lywlywlywlywlyw/sling，仓库里每个 commit 都是这篇里这些命令敲出来的。

要是你也被 git 冲突或者 reset 吓过，把这篇转给还在害怕的那个朋友吧。

我们，下篇再见。

---

## English Version

Here's how it went.

Yesterday I published a list of basic Linux commands, and afterwards a friend asked me in the comments: okay, I know the commands, but what about git?

He's right. Git is where people really get wrecked.

And I have a personal reason for writing about git. A few days ago I went through a git rescue first-hand, rewriting history with filter-branch to bring back five commits whose author "did not exist" — that's the piece "My open-source project had commits from people who don't exist". Writing it made me realize there is a whole cognitive gap between git's daily operations and git's life-saving operations, worth spelling out on its own.

As usual, not in manual order, but in the order you'll actually run into them. Every command can be copied straight out.

Step one, let git know who you are.

After installing git, the first thing to do isn't clone, it's setting your identity. git config --global user.name your name, git config --global user.email your email. These two lines decide who signs every commit you ever make.

I put this one first because of a lesson written in blood. That gray avatar story from the last post? The root cause was the email. One more thing the last post didn't say: if you have multiple emails (school, work, personal), don't agonize over which one to use — bind all of them in GitHub settings and be done with it.

Then comes the main loop you use every single day.

git clone the repo URL pulls the whole remote down. git status shows what state things are in — which files changed, which aren't staged yet. I type it dozens of times a day; whenever in doubt about the repo, run status first. git add filename puts a change into the staging area, git add . puts everything in. git commit -m "message" packs the staged content into one commit. git push sends it to the cloud.

These five form a loop: clone or pull, change, add, commit, push. The "muscle memory" I mentioned in the last post — for git it's exactly these five.

One more word on pull. git pull means "fetch what's new on the remote and merge it". If you write the same code from several machines, pull before you start each session and half the inexplicable conflicts disappear.

Then, reading history.

git log shows the commit history. git log --oneline is the compact version, titles only, and it's the one I basically always use. git show hash shows exactly what a given commit changed. git diff shows uncommitted changes in the working tree; a quick diff before committing is the last line of defense against pushing debug code to production.

Branches are git's core trick, but day to day they're simple.

git branch lists branches, git branch name creates one, git switch name (or the older git checkout name) switches to it. git switch -c name creates a branch and switches to it in one step.

When do you use a branch? When you're about to change something big and are afraid of breaking the working version: open a branch, mess around in it, and if it works out, git merge name merges it back into the main branch; if it doesn't, delete the branch and the main branch is untouched.

git branch -d name deletes a branch, git merge name merges one. If two people changed the same place, git makes you resolve the conflict by hand: delete the <<<<<<< marker lines, keep the correct code, then add and commit. The first conflict is scary. By the third you're numb. It's a rite of passage.

Undoing things: the most valuable and the most frightening part of git.

Broke something and haven't added yet: git checkout -- filename (new form git restore filename) restores the working tree.

Added but not committed: git restore --staged filename takes it back out of the staging area.

Committed but not pushed: git reset --soft HEAD^ undoes the commit, code still there.

Pushed and want to take it back: git revert hash generates a "reverse commit" that cancels the change. Key point: for anything already pushed, always revert, never reset. Revert adds a new record that cancels it — history moves forward. Reset erases history — and once the remote has diverged from your local copy, you're forced to force push and face the fury of everyone who ever cloned this code.

I force pushed once in the UNLINKED piece, but that was rewriting emails, a case where the whole history had to be rewritten. Everyday undo: revert. No negotiation.

Then the three life-savers.

git stash: you're halfway through a change, suddenly need to switch branches for something urgent, and don't want to commit a half-finished mess — git stash tucks the changes into a drawer, and when the emergency is over, git stash pop hands them back exactly as they were.

git reflog: every position HEAD has ever been at is recorded, including commits you reset away. Almost nothing is truly lost in git. The commit you thought you deleted still has its hash in the reflog, and git reset --hard that-hash takes you back. When I first learned this command I was stunned — all that code I thought was gone had been there all along.

.gitignore: paths listed in this file simply don't exist as far as git is concerned. Logs, build artifacts, .env files with secrets in them — all go in. And write it before the first commit, because for files already committed, gitignore is powerless; you'd need git rm --cached filename to untrack them first. Getting the order wrong means a lot of extra pain.

Finally, two small config-level settings.

git config --global init.defaultBranch main makes new repositories default to a branch called main, so you stop mixing master and main. git config --global pull.rebase true or false, whatever your team prefers; once it's set, pull stops warning you every time.

That's it. Counted them up — twenty-odd again.

As usual, a few abstract words to close.

I've noticed a fundamental difference between git and the Linux commands from the last post. If you can't remember a Linux command, the worst case is looking it up. If you can't handle git, the cost is that your code history turns into mush: nobody can tell who made which change, whether it can be undone, or whether anyone dares to.

I used to think git was hard because it stitches two things together. One layer is "recording changes" — simple, just add and commit. The other is "branches and remotes under multi-person collaboration" — and that's where all the fear comes from. Separately, each layer is easy. Memorized together, of course it's chaos.

So don't memorize. Get the five-command loop of add/commit/push into your fingers, and for everything else, come back and look it up when the situation actually appears. Git is something you learn by looking things up as needed — a month and you'll have it all.

That's all. Since you've read this far, if the piece helped, go give sling a star: github.com/lywlywlywlywlyw/sling. Every commit in that repo was typed out with the commands in this piece.

If conflicts or reset have ever scared you too, send this to the friend who's still afraid.

See you in the next one.
