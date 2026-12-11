<template>
	<background></background>
	<statusBar>
		<view class="container">
			<view class="settings-card">
				<view class="title">基础设置</view>
				
				<!-- 智能搭子匹配设置 -->
				<view class="setting-section">
					<view class="section-title">智能匹配</view>
					<view class="setting-item">
						<view class="setting-info">
							<text class="setting-label">智能搭子匹配</text>
							<text class="setting-desc">智能推荐合适的学习或运动搭子</text>
						</view>
						<switch 
							:checked="settings.enable_smart_matching"
							@change="handleSmartMatchingChange"
							color="#FF6B6B"
						/>
					</view>
				</view>

				<!-- 通知设置 -->
				<view class="setting-section">
					<view class="section-title">通知设置</view>
					<view class="setting-item">
						<view class="setting-info">
							<text class="setting-label">消息通知</text>
							<text class="setting-desc">接收新消息、评论等通知</text>
						</view>
						<switch 
							:checked="settings.enable_notifications"
							@change="handleSettingChange('enable_notifications')"
							color="#FF6B6B"
						/>
					</view>
					<view class="setting-item">
						<view class="setting-info">
							<text class="setting-label">提醒通知</text>
							<text class="setting-desc">接收日程、待办等提醒</text>
						</view>
						<switch 
							:checked="settings.enable_reminders"
							@change="handleSettingChange('enable_reminders')"
							color="#FF6B6B"
						/>
					</view>
				</view>

				<!-- 隐私设置 -->
				<view class="setting-section">
					<view class="section-title">隐私设置</view>
					<view class="setting-item">
						<view class="setting-info">
							<text class="setting-label">个人信息可见</text>
							<text class="setting-desc">允许其他用户查看我的个人信息</text>
						</view>
						<switch 
							:checked="settings.profile_visible"
							@change="handleSettingChange('profile_visible')"
							color="#FF6B6B"
						/>
					</view>
					<view class="setting-item">
						<view class="setting-info">
							<text class="setting-label">活动状态可见</text>
							<text class="setting-desc">显示我的在线状态</text>
						</view>
						<switch 
							:checked="settings.status_visible"
							@change="handleSettingChange('status_visible')"
							color="#FF6B6B"
						/>
					</view>
				</view>

				<!-- 主题设置 -->
				<view class="setting-section">
					<view class="section-title">主题设置</view>
					<view class="setting-item">
						<view class="setting-info">
							<text class="setting-label">深色模式</text>
							<text class="setting-desc">切换深色主题</text>
						</view>
						<switch 
							:checked="settings.dark_mode"
							@change="handleSettingChange('dark_mode')"
							color="#FF6B6B"
						/>
					</view>
				</view>

				<!-- 清除缓存 -->
				<view class="setting-section">
					<view class="section-title">其他设置</view>
					<view class="setting-item" @click="clearCache">
						<view class="setting-info">
							<text class="setting-label">清除缓存</text>
							<text class="setting-desc">清除本地缓存数据</text>
						</view>
						<text class="arrow">></text>
					</view>
				</view>
			</view>
		</view>
	</statusBar>
</template>

<script setup>
	import { ref, onMounted } from 'vue'
	import { getUserId } from '../../utils/auth.js'
	
	const settings = ref({
		enable_smart_matching: false,
		enable_notifications: true,
		enable_reminders: true,
		profile_visible: true,
		status_visible: true,
		dark_mode: false
	})
	
	// 获取用户设置
	const getUserSettings = async () => {
		try {
			const userId = getUserId()
			if (!userId) {
				uni.showToast({
					title: '请先登录',
					icon: 'none'
				})
				return
			}
			
			const db = uniCloud.databaseForJQL()
			const { data } = await db.collection('user_settings')
				.where({
					user_id: userId
				})
				.limit(1)
				.get()
			
			if (data && data.length > 0) {
				settings.value = {
					...settings.value,
					...data[0]
				}
			} else {
				// 如果没有设置记录，创建一个新的
				const { id } = await db.collection('user_settings')
					.add({
						user_id: userId,
						...settings.value
					})
				
				settings.value = {
					_id: id,
					user_id: userId,
					...settings.value
				}
			}
		} catch (e) {
			console.error(e)
			uni.showToast({
				title: '获取设置失败',
				icon: 'none'
			})
		}
	}
	
	// 处理智能搭子匹配开关变化
	const handleSmartMatchingChange = async (e) => {
		await handleSettingChange('enable_smart_matching')(e)
	}
	
	// 通用设置变更处理函数
	const handleSettingChange = (key) => async (e) => {
		try {
			const newValue = e.detail.value
			const userId = getUserId()
			
			if (!userId) {
				uni.showToast({
					title: '请先登录',
					icon: 'none'
				})
				return
			}
			
			const db = uniCloud.databaseForJQL()
			await db.collection('user_settings')
				.doc(settings.value._id)
				.update({
					[key]: newValue,
					updateTime: Date.now()
				})
			
			settings.value[key] = newValue
			
			// 显示相应的提示信息
			const messages = {
				enable_smart_matching: newValue ? '已开启智能匹配' : '已关闭智能匹配',
				enable_notifications: newValue ? '已开启消息通知' : '已关闭消息通知',
				enable_reminders: newValue ? '已开启提醒通知' : '已关闭提醒通知',
				profile_visible: newValue ? '已开启个人信息可见' : '已关闭个人信息可见',
				status_visible: newValue ? '已开启活动状态可见' : '已关闭活动状态可见',
				dark_mode: newValue ? '已切换为深色模式' : '已切换为浅色模式'
			}
			
			uni.showToast({
				title: messages[key],
				icon: 'success'
			})
		} catch (e) {
			console.error(e)
			uni.showToast({
				title: '设置失败',
				icon: 'none'
			})
		}
	}
	
	// 清除缓存
	const clearCache = async () => {
		try {
			await uni.showModal({
				title: '提示',
				content: '确定要清除缓存吗？',
				success: async (res) => {
					if (res.confirm) {
						await uni.clearStorage()
						uni.showToast({
							title: '清除成功',
							icon: 'success'
						})
					}
				}
			})
		} catch (e) {
			console.error(e)
			uni.showToast({
				title: '清除失败',
				icon: 'none'
			})
		}
	}
	
	onMounted(() => {
		getUserSettings()
	})
</script>

<style lang="scss" scoped>
	.container {
		padding: 30rpx;
	}
	
	.settings-card {
		background: linear-gradient(135deg, #B0C4DE 0%, #ADD8E6 100%);
		border-radius: 50rpx;
		padding: 40rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
	}
	
	.title {
		font-size: 40rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 40rpx;
		text-align: center;
	}
	
	.setting-section {
		margin-bottom: 40rpx;
		
		&:last-child {
			margin-bottom: 0;
		}
	}
	
	.section-title {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 20rpx;
		padding-left: 20rpx;
		border-left: 8rpx solid #FF6B6B;
	}
	
	.setting-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 30rpx;
		background: rgba(255, 255, 255, 0.3);
		border-radius: 30rpx;
		margin-bottom: 20rpx;
		
		&:last-child {
			margin-bottom: 0;
		}
		
		&:active {
			background: rgba(255, 255, 255, 0.4);
		}
	}
	
	.setting-info {
		flex: 1;
		margin-right: 30rpx;
	}
	
	.setting-label {
		display: block;
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 10rpx;
	}
	
	.setting-desc {
		display: block;
		font-size: 24rpx;
		color: #666;
	}
	
	.arrow {
		font-size: 32rpx;
		color: #666;
		font-family: monospace;
	}
</style> 