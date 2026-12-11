<template>
	<background></background>

		<view class="container">
			<!-- 用户信息卡片 -->
			<view class="user-card">
				<image class="top-bg" src="/static/mine/top.svg" mode="aspectFill"></image>
				<view class="user-info" @click="onClick">
					<view class="avatar-container">
						<image class="avatar" :src="isLoggedIn ? (userInfo?.avatar || '/static/mine/default.svg') : '/static/mine/default.svg'" mode="aspectFill"></image>
					</view>
					<view class="user-text">
						<text class="username">{{isLoggedIn ? (userInfo?.nickname || '维宝' + userInfo?.phone) : '游客'}}</text>
						<view class="id-container" v-if="isLoggedIn">
							<text class="user-id">积分：{{userInfo?.points || 0}}分</text>
							<view class="notification-dot"></view>
						</view>
					</view>
				</view>
			</view>

			<view class="content-container">
				<!-- 功能导航卡片 -->
				<view class="nav-card">
					<view class="nav-grid">
						<view class="nav-item">
							<image class="nav-icon" src="/static/mine/historyPartner.svg"></image>
							<text>历史搭子</text>
						</view>
						<view class="nav-item">
							<view class="badge">2</view>
							<image class="nav-icon" src="/static/mine/notice.svg"></image>
							<text>通知</text>
						</view>
						<view class="nav-item" @click="goToLogin">
							<image class="nav-icon" src="/static/mine/login.svg"></image>
							<text>{{isLoggedIn ? '退出登录' : '登录/注册'}}</text>
						</view>
					</view>
				</view>

				<!-- 设置选项卡片 -->
				<view class="settings-card">
					<view class="setting-item" @click="goToSuggestion">
						<image class="setting-icon" src="/static/mine/label.svg"></image>
						<text>建议信箱</text>
					</view>
					<view class="setting-item" @click="checkUpdate">
						<image class="setting-icon" src="/static/mine/label.svg"></image>
						<text>版本更新</text>
					</view>
					<view class="setting-item" @click="goToSettings">
						<image class="setting-icon" src="/static/mine/label.svg"></image>
						<text>基础设置</text>
					</view>
				</view>
			</view>

			<view class="debug-section" v-if="isDev">
				<button @click="exportLog" type="primary">导出日志</button>
			</view>
		</view>

</template>

<script setup>
	import { ref } from 'vue'
	import { onShow } from '@dcloudio/uni-app'
	import { clearAuth, getUserId } from '../../utils/auth.js'
	import db from '../../utils/request.js'
	
	const currentUser = ref(null)
	const userInfo = ref(null)
	const isLoggedIn = ref(false)
	
	// 检查登录状态
	const checkLoginStatus = async () => {
		try {
			const token = uni.getStorageSync('token')
			const userId = uni.getStorageSync('userId')
			
			if (!token || !userId) {
				isLoggedIn.value = false
				userInfo.value = null
				return
			}
			
			const db = uniCloud.databaseForJQL()
			const { data } = await db.collection('users')
				.where({
					_id: userId,
					token: token,
					tokenExpireTime: db.command.gte(Date.now())
				})
				.field('_id,phone,nickname,avatar,points,token,tokenExpireTime')
				.get()
			
			if (data && data.length > 0) {
				userInfo.value = data[0]
				isLoggedIn.value = true
				
				// 如果 token 快过期了（比如剩余1天），则自动续期
				const remainingTime = data[0].tokenExpireTime - Date.now()
				if (remainingTime < 24 * 60 * 60 * 1000) {
					const newTokenExpireTime = Date.now() + 7 * 24 * 60 * 60 * 1000
					await db.collection('users').doc(userId).update({
						tokenExpireTime: newTokenExpireTime
					})
				}
			} else {
				// token 无效或过期
				isLoggedIn.value = false
				userInfo.value = null
				uni.removeStorageSync('token')
				uni.removeStorageSync('userId')
			}
		} catch (e) {
			isLoggedIn.value = false
			userInfo.value = null
		}
	}
	
	// 处理退出登录
	const handleLogout = async () => {
		// 显示确认对话框
		uni.showModal({
			title: '确认退出',
			content: '确定要退出登录吗？',
			confirmText: '确认退出',
			cancelText: '取消',
			success: async (res) => {
				if (res.confirm) {
					try {
						const userId = uni.getStorageSync('userId')
						const db = uniCloud.database()
						
						await db.collection('users').doc(userId).update({
							loginStatus: false,
							token: null,
							tokenExpireTime: null
						})
						
						// 清除本地存储的登录信息
						clearAuth()
						
						uni.showToast({
							title: '已退出登录',
							icon: 'success',
							duration: 1500
						})
						
						setTimeout(() => {
							uni.navigateTo({
								url: '/pages/mine/login'
							})
						}, 1500)
					} catch (e) {
						console.error(e)
						uni.showToast({
							title: '退出失败',
							icon: 'error'
						})
					}
				}
			}
		})
	}
	
	// 处理登录/注册按钮点击
	const goToLogin = async () => {
		if (isLoggedIn.value) {
			handleLogout()
		} else {
			uni.navigateTo({
				url: '/pages/mine/login'
			})
		}
	}
	
	// 页面显示时检查登录状态
	onShow(() => {
		checkLoginStatus()
	})

	const onClick = () => {
		if (!isLoggedIn.value) {
			uni.navigateTo({
				url: '/pages/mine/login'
			})
			return
		}
		uni.navigateTo({
			url: '/pages/mine/info'
		})
	}

	// 检查更新
	const checkUpdate = async () => {
		// #ifdef APP-PLUS
		try {
			const currentVersion = plus.runtime.version
			console.log('当前版本号:', currentVersion)
			
			// 调用云函数检查更新
			console.log('开始调用检查更新云函数...')
			const { result } = await uniCloud.callFunction({
				name: 'checkUpdate'
			})
			console.log('云函数返回结果:', result)
			
			if (!result.success) {
				console.error('检查更新失败:', result.message)
				uni.showToast({
					title: '检查更新失败',
					icon: 'none'
				})
				return
			}
			
			const { version, downloadUrl, updateLog, forceUpdate } = result.data
			console.log('获取到的更新信息:', {
				version,
				downloadUrl,
				updateLog,
				forceUpdate
			})
			
			// 比较版本号
			if (compareVersion(version, currentVersion) <= 0) {
				uni.showToast({
					title: '已是最新版本',
					icon: 'none'
				})
				return
			}
			
			// 显示更新提示
			uni.showModal({
				title: '发现新版本',
				content: updateLog,
				confirmText: '立即更新',
				cancelText: forceUpdate ? '退出应用' : '暂不更新',
				success: (res) => {
					if (res.confirm) {
						// 下载新版本
						uni.showLoading({
							title: '下载中...'
						})
						
						const downloadTask = uni.downloadFile({
							url: downloadUrl,
							success: (downloadResult) => {
								if (downloadResult.statusCode === 200) {
									plus.runtime.install(
										downloadResult.tempFilePath, 
										{ force: false },
										() => {
											uni.hideLoading()
											plus.runtime.restart()
										},
										(e) => {
											uni.hideLoading()
											uni.showToast({
												title: '安装失败',
												icon: 'none'
											})
										}
									)
								}
							},
							fail: () => {
								uni.hideLoading()
								uni.showToast({
									title: '下载失败',
									icon: 'none'
								})
							}
						})
						
						downloadTask.onProgressUpdate((res) => {
							uni.showLoading({
								title: `下载中(${res.progress}%)`
							})
						})
					} else if (forceUpdate) {
						// 强制更新时，取消则退出应用
						plus.runtime.quit()
					}
				}
			})
		} catch (e) {
			console.error(e)
			uni.showToast({
				title: '检查更新失败',
				icon: 'none'
			})
		}
		// #endif
		
		// #ifndef APP-PLUS
		uni.showToast({
			title: '当前环境不支持更新',
			icon: 'none'
		})
		// #endif
	}

	// 比较版本号
	const compareVersion = (v1, v2) => {
		const v1Parts = v1.split('.').map(Number)
		const v2Parts = v2.split('.').map(Number)
		
		for (let i = 0; i < Math.max(v1Parts.length, v2Parts.length); i++) {
			const v1Part = v1Parts[i] || 0
			const v2Part = v2Parts[i] || 0
			
			if (v1Part > v2Part) return 1
			if (v1Part < v2Part) return -1
		}
		
		return 0
	}

	// 退出登录
	const logout = async () => {
		try {
			const userId = getUserId()
			if (userId) {
				// 更新数据库中的登录状态
				await db.collection('users')
					.doc(userId)
					.update({
						loginStatus: false
					})
			}
			
			// 清除所有认证信息和本地存储
			clearAuth()
			uni.clearStorageSync()
			
			// 跳转到登录页
			uni.reLaunch({
				url: '/pages/login/login'
			})
		} catch (e) {
			console.error('退出登录失败:', e)
			uni.showToast({
				title: '退出失败',
				icon: 'error'
			})
		}
	}

	// 处理基础设置点击
	const goToSettings = () => {
		if (!isLoggedIn.value) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			})
			return
		}
		uni.navigateTo({
			url: '/pages/mine/settings'
		})
	}

	// 处理建议信箱点击
	const goToSuggestion = () => {
		if (!isLoggedIn.value) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			})
			return
		}
		uni.navigateTo({
			url: '/pages/mine/suggestion'
		})
	}

	// 导出日志
	const exportLog = () => {
		// #ifdef APP-PLUS
		try {
			const logFile = plus.io.convertLocalFileSystemURL('_doc/logs.txt')
			const fileReader = plus.io.getFileReader()
			fileReader.readAsText(logFile, 'utf-8', (text) => {
				console.log('日志内容:', text)
				// 将日志保存到手机存储
				const fileName = `app_log_${new Date().toISOString()}.txt`
				const filePath = `_doc/${fileName}`
				plus.io.requestFileSystem(plus.io.PUBLIC_DOWNLOADS, (fs) => {
					fs.root.getFile(fileName, { create: true }, (fileEntry) => {
						fileEntry.createWriter((writer) => {
							writer.write(text)
							uni.showToast({
								title: '日志已导出到下载目录',
								icon: 'success'
							})
						})
					})
				})
			})
		} catch (e) {
			console.error('导出日志失败:', e)
			uni.showToast({
				title: '导出日志失败',
				icon: 'none'
			})
		}
		// #endif
	}
</script>

<style lang="scss" scoped>
	.container {
		display: flex;
		flex-direction: column;
	}

	// 用户信息卡片
	.user-card {
		overflow: visible;
		position: relative;
		border-radius: 50rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		margin-bottom: 30rpx;
		overflow: hidden;
		background: #FFF;
		height:400rpx;
		width: 100%;
	}

	.top-bg {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
	}

	.user-info {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-top: 100rpx;
	}

	.avatar-container {
		width: 160rpx;
		height: 160rpx;
		background: #FFF;
		border-radius: 80rpx;
		padding: 6rpx;
		margin-bottom: 12rpx;
	}

	.avatar {
		width: 100%;
		height: 100%;
		border-radius: 50%;
		background: #D3D3D3;
	}

	.user-text {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.username {
		font-size: 36rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 10rpx;
	}

	.id-container {
		position: relative;
		display: flex;
		align-items: center;
	}

	.user-id {
		font-size: 24rpx;
		color: #999;
	}

	.notification-dot {
		width: 12rpx;
		height: 12rpx;
		border-radius: 50%;
		background: #FF6B6B;
		margin-left: 10rpx;
	}

	.content-container {
		padding: 0 30rpx;
	}

	// 功能导航卡片
	.nav-card {
		background: linear-gradient(135deg, #FFB6C1 0%, #FFC0CB 100%);
		border-radius: 50rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		padding: 30rpx;
		margin-bottom: 30rpx;

		.nav-item {
			text {
				color: #333333;
			}
		}
	}

	.nav-grid {
		display: flex;
		justify-content: space-around;
	}

	.nav-item {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10rpx;

		.nav-icon {
			width: 60rpx;
			height: 60rpx;
		}

		text {
			font-size: 28rpx;
			color: #666;
		}
	}

	.badge {
		position: absolute;
		top: -10rpx;
		right: -10rpx;
		background: #FF6B6B;
		color: #FFF;
		font-size: 20rpx;
		padding: 2rpx 8rpx;
		border-radius: 20rpx;
		z-index: 1;
	}

	// 设置选项卡片
	.settings-card {
		background: linear-gradient(135deg, #B0C4DE 0%, #ADD8E6 100%);
		border-radius: 50rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		padding: 20rpx;

		.setting-item {
			border-bottom: 1rpx solid rgba(255, 255, 255, 0.3);

			text {
				color: #333333;
			}
		}
	}

	.setting-item {
		display: flex;
		align-items: center;
		padding: 30rpx;
		border-bottom: 1rpx solid rgba(255, 255, 255, 0.3);
		position: relative;
		z-index: 1;
		
		&:active {
			opacity: 0.7;
		}

		.setting-icon {
			width: 40rpx;
			height: 40rpx;
			margin-right: 20rpx;
			pointer-events: none;
		}

		text {
			font-size: 30rpx;
			color: #333;
			pointer-events: none;
		}
	}

	.debug-section {
		padding: 20rpx;
		background: #FFF;
		border-radius: 50rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		margin-top: 30rpx;

		button {
			width: 100%;
			height: 80rpx;
			background: linear-gradient(135deg, #FFB6C1 0%, #FFC0CB 100%);
			border-radius: 50rpx;
			color: #FFF;
			font-size: 32rpx;
			font-weight: bold;
			border: none;
			cursor: pointer;
		}
	}
</style>
