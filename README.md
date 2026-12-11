# Multidimensional Journal App

A life-management app for university students that brings study planning, daily records, data visualization, and AI-assisted suggestions together in one place. It was developed as a Student Research Training Program (SRTP) project at Chongqing University under the supervision of Prof. Ruilong Yang, and the project was rated Excellent at its final review. It was also included in the *SRTP Outstanding Projects Showcase of Hongshen Honors School, Class of 2024* (《SRTP大学生科研训练计划-弘深学院2024级优秀项目展示册》). The app also received an electronic copyright certification through the Yibanquan platform.

**Website (archived):** [tohay.top/multidimensional-journal](http://tohay.top/multidimensional-journal/)

## Overview

The project follows a "record, analyze, give feedback" loop: users record their study and daily life across several dimensions, the app organizes the records by type and date, charts show how plans are being completed, and a large language model provides conversational suggestions.

- **Multidimensional records**: Study plans, homework, journal notes, exercise, and expenses, with search and filtering by date and type.
- **Plan management**: Daily plans with start and end times, priority sliders, completion status, and binding to long-term goals.
- **Data analysis**: Charts of app usage time and plan completion. The app usage chart uses sample data in this historical version.
- **AI assistant**: A chat panel that combines user data with prompts to generate personalized suggestions, built on the DeepSeek API as a prototype.
- **Community**: A sharing section with posts, comments, likes, and study-partner matching.
- **Account and utilities**: Phone number login with SMS verification, OCR text recognition, and an in-app update check.

## Screenshots

Screen recordings from the project's final demo. The app interface is in Chinese.

<p align="center">
  <a href="https://www.bilibili.com/video/BV1ZX3mzrENC"><img src="docs/images/video-cover.jpg" width="640" alt="Watch the demo video on Bilibili"></a>
  <br>
  <sub>Demo video (90 seconds, on Bilibili)</sub>
</p>

<table>
  <tr>
    <td align="center"><img src="docs/images/home.jpg" width="200" alt="Home"><br><sub>Home</sub></td>
    <td align="center"><img src="docs/images/study-plan.jpg" width="200" alt="Add a study plan"><br><sub>Add a study plan</sub></td>
    <td align="center"><img src="docs/images/plan-details.jpg" width="200" alt="Time and priority"><br><sub>Time and priority</sub></td>
    <td align="center"><img src="docs/images/add-goal.jpg" width="200" alt="Add a goal"><br><sub>Add a goal</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/goal-binding.jpg" width="200" alt="Bind a plan to a goal"><br><sub>Bind a plan to a goal</sub></td>
    <td align="center"><img src="docs/images/homework.jpg" width="200" alt="Homework"><br><sub>Homework</sub></td>
    <td align="center"><img src="docs/images/journal.jpg" width="200" alt="Journal with mood tags"><br><sub>Journal with mood tags</sub></td>
    <td align="center"><img src="docs/images/exercise.jpg" width="200" alt="Start an exercise"><br><sub>Start an exercise</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/records.jpg" width="200" alt="Ongoing exercise"><br><sub>Ongoing exercise</sub></td>
    <td align="center"><img src="docs/images/diet.jpg" width="200" alt="Diet record"><br><sub>Diet record</sub></td>
    <td align="center"><img src="docs/images/analysis.jpg" width="200" alt="Data analysis"><br><sub>Data analysis</sub></td>
    <td align="center"><img src="docs/images/ai-chat.jpg" width="200" alt="AI suggestions"><br><sub>AI suggestions</sub></td>
  </tr>
</table>

## Project Structure

```text
├── pages/                 App pages
│   ├── index/             Home page and records
│   ├── plan/              Plans and goals
│   ├── analyse/           Charts and the AI assistant
│   ├── share/             Community posts and study partners
│   └── mine/              Login, profile, settings, feedback
├── components/            Shared components (pickers, popups, OCR, etc.)
├── uniCloud-aliyun/
│   ├── cloudfunctions/    Cloud functions (SMS code, OCR, update check)
│   └── database/          Database schemas (no data)
├── uni_modules/           Third-party uni-app plugins
├── static/                Images and icons
├── utils/                 Auth, request, and push helpers
└── docs/
    ├── index.html         Archived project website (GitHub Pages)
    ├── images/            Screenshots
    └── process/           Project process documents
```

## Getting Started

This is a [uni-app](https://uniapp.dcloud.net.cn/) (Vue 3) project for [HBuilderX](https://www.dcloud.io/hbuilderx.html). Its database and cloud functions were deployed on a uniCloud Alibaba Cloud (`aliyun`) service space.

To run it, open the folder in HBuilderX, bind your own uniCloud service space, and create the local configuration files from these templates:

- `config.example.js`: DeepSeek API key for the AI assistant
- `uniCloud-aliyun/cloudfunctions/sendSmsCode/config.example.json`: Alibaba Cloud SMS
- `uniCloud-aliyun/cloudfunctions/ocrRecognize/config.example.json`: Alibaba Cloud OCR

> **Note:** uniCloud is retiring its Alibaba Cloud service spaces. New spaces can no longer be created since November 1, 2026, and existing spaces will stop on September 30, 2027. See the official announcement: [uniCloud 阿里云服务空间渐进式下线公告及平滑迁移方案](https://ask.dcloud.net.cn/article/42719).

## Process Documents

The `docs/process` folder keeps some documents from the project's development. They are written in Chinese.

| File | Content |
| --- | --- |
| [立项答辩.pdf](docs/process/立项答辩.pdf) | Slides from the project proposal defense |
| [结项答辩.pdf](docs/process/结项答辩.pdf) | Slides from the final project defense |
| [项目简介.pdf](docs/process/项目简介.pdf) | Project brief and planned record dimensions |
| [需求调研小结.pdf](docs/process/需求调研小结.pdf) | Summary of the requirements survey (79 valid responses) |
| [需求调研客观题统计.pdf](docs/process/需求调研客观题统计.pdf) | Aggregated statistics of the survey's multiple-choice questions |
| [软件调研.xlsx](docs/process/软件调研.xlsx) | Research on existing apps |
| [核心功能初步规划.pdf](docs/process/核心功能初步规划.pdf) | Early plan of the core features on the record page |

## Limitations

This is a student research prototype built in 2025. The code is kept as it was written, apart from moving keys into local configuration files. An Android package was distributed to users during the project, but the app is no longer maintained, and the package is not provided here because it depends on the retired backend.

**Security**
- The AI assistant calls the DeepSeek API directly from the client, so the key would ship inside the app. It should be moved into a cloud function.
- Several database schemas allow any client to read or write, including `users` and `admin_auth`. Permissions need to be limited to the record owner.
- SMS verification codes are stored in a client-writable collection. Code verification should happen only in cloud functions.

**Incomplete features**
- Editing an existing record or plan is not implemented yet; the app shows "under development".
- The app usage chart uses sample data instead of real device usage.
- Some features described on the website, such as weekly and monthly report export, budget alerts, and deadline reminders, were planned but not built.

## Team

- **Supervisor**: Prof. Ruilong Yang
- **Members**: Haoyu Tong (project lead), Tinglan Cai, Xiaoyang He, Ziyang Hu (left the project midway)

## License

- **Code**: [MIT License](LICENSE).
- **Documents and media** in `docs/` (screenshots, process documents, archived website): [CC BY-NC 4.0](docs/LICENSE.md).
- **Third-party plugins** in `uni_modules/` keep their own licenses.
