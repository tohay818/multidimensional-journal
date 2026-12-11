<template>
	<background></background>
	<statusBar>
		<view class="container">
			<view class="suggestion-card">
				<view class="title">建议信箱</view>
				<view class="subtitle">您的建议是我们进步的动力</view>
				
				<!-- 标签页切换 -->
				<view class="tabs">
					<view 
						class="tab-item" 
						:class="{ active: activeTab === 'submit' }"
						@tap="activeTab = 'submit'"
					>
						提交建议
					</view>
					<view 
						class="tab-item" 
						:class="{ active: activeTab === 'history' }"
						@tap="activeTab = 'history'"
					>
						历史建议
					</view>
				</view>
				
				<!-- 提交建议页面 -->
				<view v-if="activeTab === 'submit'" class="tab-content">
					<!-- 富文本编辑器 -->
					<view class="editor-container">
						<editor
							id="editor"
							class="editor"
							:placeholder="'请输入您的建议（最多5000字）\n可以添加图片来更好地说明问题\n我们会认真阅读每一条建议'"
							@ready="onEditorReady"
							@input="onEditorInput"
							@statuschange="onStatusChange"
						></editor>
						
						<!-- 工具栏 -->
						<view class="toolbar">
							<view class="tool-group">
								<view class="tool-item" @tap="format('bold')" :class="{ active: formats.bold }" hover-class="tool-hover">
									<text class="tool-icon">B</text>
								</view>
								<view class="tool-item" @tap="format('italic')" :class="{ active: formats.italic }" hover-class="tool-hover">
									<text class="tool-icon">I</text>
								</view>
								<view class="tool-item" @tap="format('underline')" :class="{ active: formats.underline }" hover-class="tool-hover">
									<text class="tool-icon">U</text>
								</view>
							</view>
							
							<view class="tool-group">
								<view class="tool-item" @tap="format('align', 'left')" :class="{ active: formats.align === 'left' }" hover-class="tool-hover">
									<text class="tool-icon">⟵</text>
								</view>
								<view class="tool-item" @tap="format('align', 'center')" :class="{ active: formats.align === 'center' }" hover-class="tool-hover">
									<text class="tool-icon">⟷</text>
								</view>
								<view class="tool-item" @tap="format('align', 'right')" :class="{ active: formats.align === 'right' }" hover-class="tool-hover">
									<text class="tool-icon">⟶</text>
								</view>
							</view>
							
							<view class="tool-group">
								<view class="tool-item" @tap="insertImage" hover-class="tool-hover">
									<text class="tool-icon">🖼️</text>
								</view>
								<view class="tool-item" @tap="insertDivider" hover-class="tool-hover">
									<text class="tool-icon">—</text>
								</view>
								<view class="tool-item" @tap="removeFormat" hover-class="tool-hover">
									<text class="tool-icon">清</text>
								</view>
							</view>
							
							<view class="tool-group">
								<view class="tool-item" @tap="undo" hover-class="tool-hover">
									<text class="tool-icon">↶</text>
								</view>
								<view class="tool-item" @tap="redo" hover-class="tool-hover">
									<text class="tool-icon">↷</text>
								</view>
							</view>
						</view>
					</view>
					
					<!-- 提交按钮 -->
					<button 
						class="submit-btn" 
						:class="{ 'submit-btn-disabled': !hasContent || isSubmitting }"
						:disabled="!hasContent || isSubmitting"
						@tap="submitSuggestion"
						hover-class="submit-btn-hover"
					>
						<text class="submit-text">{{ isSubmitting ? '提交中...' : '提交建议' }}</text>
					</button>
				</view>
				
				<!-- 历史建议页面 -->
				<view v-else class="tab-content">
					<view v-if="loading" class="loading">
						<text>加载中...</text>
					</view>
					<view v-else-if="suggestions.length === 0" class="empty">
						<text>暂无建议记录</text>
					</view>
					<scroll-view v-else scroll-y class="history-list">
						<view 
							v-for="(item, index) in suggestions" 
							:key="index"
							class="history-item"
						>
							<view class="history-header">
								<text class="history-time">{{ formatTime(item.create_time) }}</text>
								<view :class="['status-tag', item.status]">
									{{ getStatusText(item.status) }}
								</view>
							</view>
							<view class="history-content" v-html="item.content"></view>
							<view v-if="item.reply" class="reply">
								<view class="reply-title">官方回复：</view>
								<view class="reply-content">{{ item.reply }}</view>
								<view class="reply-time">{{ formatTime(item.reply_time) }}</view>
							</view>
						</view>
					</scroll-view>
				</view>
			</view>
		</view>
	</statusBar>
</template>

<script setup>
	import { ref, onMounted, watch } from 'vue'
	import { getUserId, getToken } from '../../utils/auth.js'
	
	const editorCtx = ref(null)
	const hasContent = ref(false)
	const isSubmitting = ref(false)
	const formats = ref({})
	
	// 新增变量
	const activeTab = ref('submit')
	const loading = ref(false)
	const suggestions = ref([])
	
	// 编辑器准备就绪
	const onEditorReady = () => {
		uni.createSelectorQuery().select('#editor').context((res) => {
			editorCtx.value = res.context
		}).exec()
	}
	
	// 编辑器内容变化
	const onEditorInput = (e) => {
		// 移除HTML标签和空白字符后检查是否有实际内容
		const content = e.detail.html.replace(/<[^>]+>/g, '').trim()
		hasContent.value = content.length > 0
	}
	
	// 编辑器状态变化
	const onStatusChange = (e) => {
		formats.value = e.detail
	}
	
	// 格式化文本
	const format = (name, value) => {
		editorCtx.value?.format(name, value)
	}
	
	// 插入图片
	const insertImage = async () => {
		try {
			// 选择图片
			const res = await uni.chooseImage({
				count: 1,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera']
			});
			
			if (!res || !res.tempFilePaths || !res.tempFilePaths[0]) {
				throw new Error('选择图片失败');
			}
			
			const tempFilePath = res.tempFilePaths[0];
			
			// 上传图片到云存储
			uni.showLoading({ title: '上传中...' });
			
			const uploadRes = await uniCloud.uploadFile({
				filePath: tempFilePath,
				cloudPath: `suggestion-images/${Date.now()}-${Math.random().toString(36).slice(-6)}.jpg`
			});
			
			// 插入图片到编辑器
			if (editorCtx.value) {
				editorCtx.value.insertImage({
					src: uploadRes.fileID,
					alt: '建议图片',
					width: '100%',
					success: () => {
						uni.hideLoading();
					},
					fail: (err) => {
						console.error('插入图片失败:', err);
						uni.hideLoading();
						uni.showToast({
							title: '插入图片失败',
							icon: 'none'
						});
					}
				});
			}
		} catch (e) {
			console.error('图片处理失败:', e);
			uni.hideLoading();
			uni.showToast({
				title: e.message || '插入图片失败',
				icon: 'none'
			});
		}
	};
	
	// 插入分割线
	const insertDivider = () => {
		editorCtx.value?.insertDivider()
	}
	
	// 清除格式
	const removeFormat = () => {
		editorCtx.value?.removeFormat()
	}
	
	// 撤销
	const undo = () => {
		editorCtx.value?.undo()
	}
	
	// 重做
	const redo = () => {
		editorCtx.value?.redo()
	}
	
	// 获取历史建议列表
	const fetchSuggestions = async () => {
		const userId = getUserId()
		if (!userId) return
		
		try {
			loading.value = true
			const db = uniCloud.databaseForJQL()
			const { data } = await db.collection('suggestions')
				.where(`user_id == '${userId}'`)
				.orderBy('create_time desc')
				.get()
			
			suggestions.value = data
		} catch (e) {
			console.error(e)
			uni.showToast({
				title: '获取历史记录失败',
				icon: 'none'
			})
		} finally {
			loading.value = false
		}
	}
	
	// 格式化时间
	const formatTime = (timestamp) => {
		if (!timestamp) return ''
		const date = new Date(timestamp)
		return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
	}
	
	// 获取状态文本
	const getStatusText = (status) => {
		const statusMap = {
			pending: '待处理',
			processing: '处理中',
			completed: '已完成',
			rejected: '已驳回'
		}
		return statusMap[status] || '未知状态'
	}
	
	// 监听标签页切换
	watch(activeTab, (newVal) => {
		if (newVal === 'history') {
			fetchSuggestions()
		}
	})
	
	// 添加登录检查函数
	const checkLogin = () => {
		if (!getToken()) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			})
			return false
		}
		return true
	}
	
	// 修改提交建议前的检查
	const submitSuggestion = async () => {
		if (!checkLogin()) return
		
		try {
			isSubmitting.value = true
			
			// 获取编辑器内容
			if (!editorCtx.value) {
				throw new Error('编辑器未初始化')
			}
			
			const content = await new Promise((resolve, reject) => {
				editorCtx.value.getContents({
					success: (res) => resolve(res.html),
					fail: reject
				})
			})
			
			// 检查内容是否为空（移除HTML标签和空白字符后）
			const plainContent = content.replace(/<[^>]+>/g, '').trim()
			if (!plainContent) {
				uni.showToast({
					title: '内容不能为空',
					icon: 'none'
				})
				isSubmitting.value = false
				return
			}
			
			const db = uniCloud.databaseForJQL()
			await db.collection('suggestions').add({
				user_id: getUserId(),
				content: content
			})
			
			uni.showToast({
				title: '提交成功',
				icon: 'success'
			})
			
			// 清空编辑器
			editorCtx.value?.clear()
			hasContent.value = false
			
			// 提交成功后刷新列表
			await fetchSuggestions()
			
			// 延迟返回
			setTimeout(() => {
				uni.navigateBack()
			}, 1500)
			
		} catch (e) {
			console.error(e)
			uni.showToast({
				title: '提交失败',
				icon: 'none'
			})
		} finally {
			isSubmitting.value = false
		}
	}
</script>

<style lang="scss" scoped>
	.container {
		padding: 30rpx;
		min-height: 90vh;
		display: flex;
		flex-direction: column;
	}
	
	.suggestion-card {
		background: linear-gradient(135deg, #B0C4DE 0%, #ADD8E6 100%);
		border-radius: 50rpx;
		padding: 40rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	
	.title {
		font-size: 40rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 10rpx;
		text-align: center;
	}
	
	.subtitle {
		font-size: 24rpx;
		color: #666;
		text-align: center;
		margin-bottom: 40rpx;
	}
	
	.editor-container {
		background: #FFF;
		border-radius: 30rpx;
		overflow: hidden;
		margin-bottom: 40rpx;
		box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	
	.editor {
		flex: 1;
		min-height: 400rpx;
		padding: 30rpx;
		background: #FFF;
		font-size: 28rpx;
		line-height: 1.6;
	}
	
	.toolbar {
		display: flex;
		flex-wrap: wrap;
		padding: 20rpx;
		background: #F8F8F8;
		border-top: 1rpx solid #EEE;
		gap: 20rpx;
		justify-content: center;
	}
	
	.tool-group {
		display: flex;
		gap: 10rpx;
		padding: 10rpx;
		background: rgba(0, 0, 0, 0.05);
		border-radius: 15rpx;
	}
	
	.tool-item {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		justify-content: center;
		align-items: center;
		border-radius: 10rpx;
		transition: all 0.2s;
		
		&.active {
			background: #E1E1E1;
			.tool-icon {
				color: #4CAF50;
			}
		}
	}
	
	.tool-hover {
		background: #EEE;
		transform: scale(0.95);
	}
	
	.tool-icon {
		font-size: 28rpx;
		color: #666;
		transition: color 0.2s;
	}
	
	.submit-btn {
		width: 100%;
		background: #4CAF50;
		border-radius: 44rpx;
		color: #FFF;
		font-size: 32rpx;
		font-weight: bold;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.3s;
		box-shadow: 0 4rpx 12rpx rgba(76, 175, 80, 0.3);
		
		&.submit-btn-disabled {
			background: #A5D6A7;
			box-shadow: none;
		}
	}
	
	.submit-btn-hover {
		transform: translateY(2rpx);
		box-shadow: 0 2rpx 8rpx rgba(76, 175, 80, 0.2);
	}
	
	.submit-text {
		color: #FFF;
		font-weight: bold;
	}
	
	// 新增样式
	.tabs {
		display: flex;
		margin-bottom: 30rpx;
		background: rgba(255, 255, 255, 0.3);
		border-radius: 20rpx;
		padding: 6rpx;
	}
	
	.tab-item {
		flex: 1;
		text-align: center;
		padding: 16rpx 0;
		font-size: 28rpx;
		color: #666;
		border-radius: 16rpx;
		transition: all 0.3s;
		
		&.active {
			background: #FFF;
			color: #4CAF50;
			font-weight: bold;
			box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
		}
	}
	
	.tab-content {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0; // 修复flex布局在某些设备上的溢出问题
	}
	
	.loading, .empty {
		height: 400rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #999;
		font-size: 28rpx;
	}
	
	.history-list {
		flex: 1;
		height: 0; // 修复flex布局在某些设备上的溢出问题
	}
	
	.history-item {
		background: #FFF;
		border-radius: 20rpx;
		padding: 30rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
	}
	
	.history-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 20rpx;
	}
	
	.history-time {
		font-size: 24rpx;
		color: #999;
	}
	
	.status-tag {
		padding: 4rpx 16rpx;
		border-radius: 12rpx;
		font-size: 24rpx;
		
		&.pending {
			background: #FFF3E0;
			color: #FF9800;
		}
		
		&.processing {
			background: #E3F2FD;
			color: #2196F3;
		}
		
		&.completed {
			background: #E8F5E9;
			color: #4CAF50;
		}
		
		&.rejected {
			background: #FFEBEE;
			color: #F44336;
		}
	}
	
	.history-content {
		font-size: 28rpx;
		line-height: 1.6;
		color: #333;
		margin-bottom: 20rpx;
	}
	
	.reply {
		background: #F5F5F5;
		border-radius: 16rpx;
		padding: 20rpx;
	}
	
	.reply-title {
		font-size: 26rpx;
		color: #666;
		margin-bottom: 10rpx;
		font-weight: bold;
	}
	
	.reply-content {
		font-size: 28rpx;
		color: #333;
		line-height: 1.5;
		margin-bottom: 10rpx;
	}
	
	.reply-time {
		font-size: 24rpx;
		color: #999;
		text-align: right;
	}
</style> 