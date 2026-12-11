<template>
	<view class="container">
		<!-- 主要内容区 -->
		<view class="main">
			<!-- Banner区域 -->
			<view class="banner">
				<text class="slogan">🌟 大学生活太复杂？「多维账本」一键承包你的所有需求！🌟</text>
				<text class="sub-slogan">从"手忙脚乱"到"六边形战士"，你只差一个App！</text>
				<text class="intro">上课赶DDL、熬夜写论文、体测愁秃头、月底吃泡面……大学生活总在"崩溃边缘"？别慌！「多维账本」——你的全能校园生活管家，学习、健康、财务、社交四大维度全面开挂，让你轻松拿捏高质量大学日常！</text>
				<button class="download-btn" @click="handleDownload">立即下载</button>
			</view>
			
			<!-- 功能特点 -->
			<view class="features">
				<view class="feature-item">
					<text class="feature-title">📌 学业卷王模式</text>
					<text class="feature-desc">• 学习账：作业清单+学习计划，一键生成专属学习进度条</text>
					<text class="feature-desc">• 智能分析：追踪学习时长分布、计划完成情况，AI智能建议</text>
				</view>
				<view class="feature-item">
					<text class="feature-title">🏃 体测逆袭神器</text>
					<text class="feature-desc">• 运动账：多种运动类型选择+数据记录，体测及格线轻松跨过</text>
					<text class="feature-desc">• 作息账：记录三餐营养、分析睡眠质量，熬夜党变身早睡战神</text>
				</view>
				<view class="feature-item">
					<text class="feature-title">💰 省钱理财福音</text>
					<text class="feature-desc">• 财务账：收支明细+预算预警，月底不再"泡面续命"</text>
					<text class="feature-desc">• 智能分析：消费趋势追踪，奶茶自由不是梦</text>
				</view>
				<view class="feature-item">
					<text class="feature-title">🎉 社交天花板</text>
					<text class="feature-desc">• 智能搭子匹配：自习搭子、饭搭子、乐跑搭子一键匹配</text>
					<text class="feature-desc">• 热梗排名+社区分享：校园趣事、话题讨论，C位出道当"梗王"</text>
				</view>
			</view>

			<!-- 为什么选择我们 -->
			<view class="why-us">
				<text class="section-title">✨ 为什么选择「多维账本」？</text>
				<view class="advantages">
					<view class="advantage-item">
						<text class="advantage-title">数据控狂喜</text>
						<text class="advantage-desc">周报、月报一键导出，学习时长、运动频率、睡眠质量全用图表说话！</text>
					</view>
					<view class="advantage-item">
						<text class="advantage-title">懒癌克星</text>
						<text class="advantage-desc">Deadline智能提醒+待办置顶，专治"拖延晚期"，ddl战神就是你！</text>
					</view>
					<view class="advantage-item">
						<text class="advantage-title">社交牛杂症</text>
						<text class="advantage-desc">既能安静记账，又能嗨翻社区，i人e人全适配！</text>
					</view>
				</view>
			</view>

			<!-- 用户评价 -->
			<view class="testimonials">
				<text class="section-title">📢 用户真实评价</text>
				<view class="testimonial-list">
					<view class="testimonial-item">
						<text class="testimonial-content">"体测800米从6分钟到4分半，乐跑规划救我狗命！"</text>
						<text class="testimonial-author">—— 某不愿透露姓名的体育渣</text>
					</view>
					<view class="testimonial-item">
						<text class="testimonial-content">"用它记录开支后，我居然攒钱去了音乐节！！"</text>
						<text class="testimonial-author">—— 月光族逆袭代表</text>
					</view>
					<view class="testimonial-item">
						<text class="testimonial-content">"社区热梗比教务处通知还及时，笑到室友以为我疯了……"</text>
						<text class="testimonial-author">—— 5G冲浪选手</text>
					</view>
				</view>
			</view>

			<!-- 下载按钮 -->
			<view class="download-section">
				<text class="download-title">🚀 现在下载，解锁校园生存王者体验！</text>
				<button class="download-btn" @click="handleDownload">立即开启多维人生</button>
			</view>
		</view>
		
		<!-- 底部信息 -->
		<view class="footer">
			<text style="display:block">联系我们:3995579110@qq.com</text>
			<a href="https://beian.miit.gov.cn/">鄂ICP备2025093502号-1</a>
		</view>

		<!-- 下载二维码弹窗 -->
		<view class="qr-modal" v-if="showQRCode" @click="closeQRCode">
			<view class="qr-content" @click.stop>
				<view class="qr-header">
					<text class="qr-title">扫码下载</text>
					<text class="close-btn" @click="closeQRCode">×</text>
				</view>
				<view class="qr-body">
					<view class="qr-platform">
						<text class="platform-title">Android版本</text>
						<image :src="androidQRCode" class="qr-image"></image>
					</view>
					<view class="qr-platform">
						<text class="platform-title">iOS版本</text>
						<image :src="iosQRCode" class="qr-image"></image>
					</view>
				</view>
				<view class="qr-footer">
					<text class="qr-tip">请使用手机扫描二维码下载</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			downloadLinks: {
				android: "http://download.duoweizhangben.xyz",  
				ios: "https://apps.apple.com/cn/app/id您的APP_ID"  // 替换为实际的App Store链接
			},
			showQRCode: false,
			androidQRCode: '',
			iosQRCode: ''
		}
	},
	mounted() {
		// 生成二维码
		this.generateQRCodes();
	},
	methods: {
		async generateQRCodes() {
			try {
				// 使用uni-app的接口生成二维码
				const androidQR = await this.generateQRCode(this.downloadLinks.android);
				const iosQR = await this.generateQRCode(this.downloadLinks.ios);
				
				this.androidQRCode = androidQR;
				this.iosQRCode = iosQR;
			} catch (error) {
				console.error('生成二维码失败:', error);
			}
		},
		generateQRCode(url) {
			// 确保URL包含协议头
			const fullUrl = url;
			return new Promise((resolve, reject) => {
				uni.request({
					url: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(fullUrl)}`,
					method: 'GET',
					responseType: 'arraybuffer',
					success: (res) => {
						const base64 = uni.arrayBufferToBase64(res.data);
						resolve(`data:image/png;base64,${base64}`);
					},
					fail: reject
				});
			});
		},
		handleDownload() {
			// 获取用户设备类型
			const userAgent = navigator.userAgent.toLowerCase();
			let downloadUrl;
			
			if (/iphone|ipad|ipod/.test(userAgent)) {
				downloadUrl = this.downloadLinks.ios;
				// 对于iOS设备，使用window.open在新标签页打开App Store
				window.open(downloadUrl, '_blank');
			} else if (/android/.test(userAgent)) {
				downloadUrl = this.downloadLinks.android;
				// 对于Android设备，直接开始下载
				window.location.href = downloadUrl;
			} else {
				// PC端显示二维码
				this.showQRCode = true;
				return;
			}
		},
		closeQRCode() {
			this.showQRCode = false;
		}
	}
}
</script>

<style lang="scss">
.container {
	min-height: 100vh;
	background-color: #f8f8f8;
}

.main {
	.banner {
		padding: 60px 20px;
		text-align: center;
		background-color: #fff;
		
		.slogan {
			font-size: 28px;
			font-weight: bold;
			color: #333;
			margin-bottom: 20px;
			display: block;
			line-height: 1.4;
		}
		
		.sub-slogan {
			font-size: 20px;
			color: #666;
			margin-bottom: 20px;
			display: block;
		}

		.intro {
			font-size: 16px;
			color: #666;
			margin-bottom: 30px;
			display: block;
			line-height: 1.6;
			max-width: 800px;
			margin: 0 auto 30px;
		}
		
		.download-btn {
			background-color: #007AFF;
			color: #fff;
			padding: 12px 40px;
			border-radius: 25px;
			font-size: 18px;
			border: none;
			display: inline-block;
			transition: all 0.3s ease;
			
			&:hover {
				transform: translateY(-2px);
				box-shadow: 0 4px 12px rgba(0,122,255,0.3);
			}
		}
	}
	
	.features {
		padding: 40px 20px;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-around;
		max-width: 1200px;
		margin: 0 auto;
		
		.feature-item {
			width: 90%;
			margin: 20px 0;
			padding: 30px;
			background-color: #fff;
			border-radius: 15px;
			box-shadow: 0 2px 10px rgba(0,0,0,0.05);
			transition: all 0.3s ease;
			
			&:hover {
				transform: translateY(-5px);
				box-shadow: 0 8px 20px rgba(0,0,0,0.1);
			}
			
			.feature-title {
				font-size: 22px;
				font-weight: bold;
				color: #333;
				margin-bottom: 15px;
				display: block;
			}
			
			.feature-desc {
				font-size: 16px;
				color: #666;
				line-height: 1.6;
				margin-bottom: 10px;
				display: block;
			}
		}
	}

	.why-us {
		padding: 40px 20px;
		background-color: #fff;
		
		.section-title {
			font-size: 24px;
			font-weight: bold;
			color: #333;
			text-align: center;
			margin-bottom: 30px;
			display: block;
		}
		
		.advantages {
			max-width: 1000px;
			margin: 0 auto;
			display: flex;
			flex-wrap: wrap;
			justify-content: space-around;
			
			.advantage-item {
				width: 30%;
				padding: 20px;
				text-align: center;
				
				.advantage-title {
					font-size: 18px;
					font-weight: bold;
					color: #333;
					margin-bottom: 10px;
					display: block;
				}
				
				.advantage-desc {
					font-size: 14px;
					color: #666;
					line-height: 1.6;
				}
			}
		}
	}

	.testimonials {
		padding: 40px 20px;
		background-color: #f8f8f8;
		
		.section-title {
			font-size: 24px;
			font-weight: bold;
			color: #333;
			text-align: center;
			margin-bottom: 30px;
			display: block;
		}
		
		.testimonial-list {
			max-width: 800px;
			margin: 0 auto;
			
			.testimonial-item {
				background-color: #fff;
				padding: 20px;
				border-radius: 10px;
				margin-bottom: 20px;
				box-shadow: 0 2px 8px rgba(0,0,0,0.05);
				
				.testimonial-content {
					font-size: 16px;
					color: #333;
					line-height: 1.6;
					margin-bottom: 10px;
					display: block;
				}
				
				.testimonial-author {
					font-size: 14px;
					color: #999;
					text-align: right;
					display: block;
				}
			}
		}
	}

	.download-section {
		padding: 60px 20px;
		text-align: center;
		background-color: #fff;
		
		.download-title {
			font-size: 24px;
			font-weight: bold;
			color: #333;
			margin-bottom: 30px;
			display: block;
		}
		
		.download-btn {
			background-color: #007AFF;
			color: #fff;
			padding: 15px 50px;
			border-radius: 30px;
			font-size: 20px;
			border: none;
			display: inline-block;
			transition: all 0.3s ease;
			
			&:hover {
				transform: translateY(-2px);
				box-shadow: 0 4px 12px rgba(0,122,255,0.3);
			}
		}
	}
}

.footer {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	width: 100%;
	text-align: center;
	padding:5px;
	background-color: #f8f8f8;

	a {
		color: #999;
		font-size: 14px;
		text-decoration: none;
		
		&:hover {
			color: #666;
		}
	}
}

/* 二维码弹窗样式 */
.qr-modal {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.5);
	display: flex;
	justify-content: center;
	align-items: center;
	z-index: 999;
}

.qr-content {
	background-color: #fff;
	border-radius: 12px;
	width: 80%;
	max-width: 600px;
	padding: 20px;
}

.qr-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20px;
	
	.qr-title {
		font-size: 20px;
		font-weight: bold;
		color: #333;
	}
	
	.close-btn {
		font-size: 24px;
		color: #999;
		cursor: pointer;
		padding: 0 10px;
	}
}

.qr-body {
	display: flex;
	justify-content: space-around;
	flex-wrap: wrap;
	gap: 20px;
	
	.qr-platform {
		text-align: center;
		
		.platform-title {
			font-size: 16px;
			color: #333;
			margin-bottom: 10px;
			display: block;
		}
		
		.qr-image {
			width: 200px;
			height: 200px;
			background-color: #f5f5f5;
			border-radius: 8px;
		}
	}
}

.qr-footer {
	margin-top: 20px;
	text-align: center;
	
	.qr-tip {
		font-size: 14px;
		color: #666;
	}
}
</style> 