<template>
	<view style="height:33px;background-color: #fff;"></view>
	<view class="container">
		<!-- 帖子内容 -->
		<view class="post-content" v-if="post">
			<view class="user-info">
				<image class="avatar" :src="post.avatar" mode="aspectFill"></image>
				<view class="user-detail">
					<text class="username">{{ post.nickname }}</text>
					<text class="post-time">{{ formatTime(post.create_time) }}</text>
				</view>
				<view class="status-tags">
					<text v-if="post.user_id === getUserId()" class="status-tag my-post">我的</text>
					<text v-if="post.user_id === getUserId() || post.status !== 1" class="status-tag" :class="getStatusClass(post.status)">{{ getStatusText(post.status) }}</text>
				</view>
				<text class="category-tag">{{ getCategoryTag(post) }}</text>
			</view>
			<view class="title">{{ post.title }}</view>
			<view class="content">{{ post.content }}</view>
			<view class="images" v-if="post.images && post.images.length">
				<image 
					v-for="(img, index) in post.images" 
					:key="index" 
					:src="img" 
					mode="aspectFill"
					@click="previewImage(post.images, index)"
				></image>
			</view>
			<view class="post-footer">
				<view class="emotions" v-if="post.emotions && post.emotions.length">
					<text 
						v-for="emotion in post.emotions" 
						:key="emotion" 
						class="emotion-tag"
					>{{ emotion }}</text>
				</view>
				<view class="actions">
					<view class="action-item" @click="handleLike">
						<image 
							class="heart-icon" 
							:src="post.isLiked ? '/static/button/liked.svg' : '/static/button/unlike.svg'"
						></image>
						<text class="count">{{ post.like_count || 0 }}</text>
					</view>
					<view class="action-item" @click="handleForward">
						<image class="forward" src='/static/share/forward.svg'></image>
						<text class="count">{{ post.forward_count || 0 }}</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 评论列表 -->
		<view class="comments-section">
			<view class="comments-header">
				<text class="comments-title">评论 {{ post?.comment_count || 0 }}</text>
			</view>
			<scroll-view 
				scroll-y 
				class="comments-list"
				@scrolltolower="loadMoreComments"
			>
				<view v-if="loading" class="loading">加载中...</view>
				<view v-else-if="comments.length === 0" class="empty">暂无评论，快来抢沙发吧~</view>
				<view 
					v-else
					v-for="comment in comments" 
					:key="comment._id" 
					class="comment-item"
				>
					<image class="comment-avatar" :src="comment.avatar" mode="aspectFill"></image>
					<view class="comment-content">
						<view class="comment-header">
							<text class="comment-username">{{ comment.nickname }}</text>
							<text class="comment-time">{{ formatTime(comment.create_time) }}</text>
						</view>
						<text class="comment-text">{{ comment.content }}</text>
					</view>
				</view>
				<view v-if="!loading && hasMore" class="load-more">上拉加载更多</view>
				<view v-if="!loading && !hasMore" class="no-more">没有更多评论了</view>
			</scroll-view>
		</view>

		<!-- 评论输入框 -->
		<view class="comment-input-section">
			<input
				v-model="commentContent"
				class="comment-input"
				:placeholder="canComment ? '说点什么...' : '内容审核通过后才能评论'"
				:focus="false"
				confirm-type="send"
				@confirm="submitComment"
				:disabled="!canComment"
			/>
			<button 
				class="submit-btn" 
				:class="{ 'disabled': !commentContent.trim() || !canComment }"
				:disabled="!commentContent.trim() || !canComment" 
				@click="submitComment"
			>发送</button>
		</view>
	</view>
</template>

<script setup>
	import { ref, onMounted, computed } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { getUserId } from '../../utils/auth.js'
	
	const post = ref(null)
	const comments = ref([])
	const loading = ref(false)
	const currentPage = ref(1)
	const pageSize = 20
	const hasMore = ref(true)
	const commentContent = ref('')
	const db = uniCloud.databaseForJQL()
	
	// 获取帖子详情
	const fetchPostDetail = async (postId) => {
		try {
			const result = await db.collection('neighborhood_posts')
				.doc(postId)
				.get()
			
			if (!result.data || result.data.length === 0) {
				uni.showToast({
					title: '帖子不存在',
					icon: 'none'
				})
				return
			}
			
			// 获取发帖用户信息
			const userResult = await db.collection('users')
				.doc(result.data[0].user_id)
				.field({
					nickname: true,
					avatar: true
				})
				.get()
			
			// 检查当前用户是否点赞过
			const userId = getUserId();
			const likeResult = await db.collection('neighborhood_likes')
				.where({
					user_id: userId,
					post_id: postId
				})
				.get();
			
			post.value = {
				...result.data[0],
				nickname: userResult.data[0]?.nickname || `用户${result.data[0].user_id.slice(-4)}`,
				avatar: userResult.data[0]?.avatar || '/static/default-avatar.png',
				isLiked: likeResult.data.length > 0
			}
		} catch (e) {
			console.error('获取帖子详情失败:', e)
			uni.showToast({
				title: '获取帖子详情失败',
				icon: 'none'
			})
		}
	}
	
	// 获取评论列表
	const fetchComments = async () => {
		if (loading.value || !hasMore.value || !post.value?._id) return
		
		loading.value = true
		try {
			const result = await db.collection('neighborhood_comments')
				.where({
					post_id: post.value._id,
					reply_to: null // 只获取直接评论，不包括回复
				})
				.orderBy('create_time desc')
				.skip((currentPage.value - 1) * pageSize)
				.limit(pageSize)
				.get()
			
			if (!result.data || result.data.length === 0) {
				hasMore.value = false
				loading.value = false
				return
			}
			
			// 获取评论用户信息
			const userIds = [...new Set(result.data.map(comment => comment.user_id))]
			const userResult = await db.collection('users')
				.where({
					_id: db.command.in(userIds)
				})
				.field({
					_id: true,
					nickname: true,
					avatar: true
				})
				.get()
			
			const userMap = new Map(userResult.data.map(user => [user._id, user]))
			
			const formattedComments = result.data.map(comment => ({
				...comment,
				nickname: userMap.get(comment.user_id)?.nickname || `用户${comment.user_id.slice(-4)}`,
				avatar: userMap.get(comment.user_id)?.avatar || '/static/default-avatar.png'
			}))
			
			if (currentPage.value === 1) {
				comments.value = formattedComments
			} else {
				comments.value.push(...formattedComments)
			}
			
			hasMore.value = formattedComments.length === pageSize
			currentPage.value++
		} catch (e) {
			console.error('获取评论列表失败:', e)
			uni.showToast({
				title: '获取评论失败',
				icon: 'none'
			})
		} finally {
			loading.value = false
		}
	}
	
	// 添加评论权限检查的计算属性
	const canComment = computed(() => {
		if (!post.value) return false;
		const userId = getUserId();
		// 如果是自己的帖子，需要审核通过才能评论
		if (post.value.user_id === userId) {
			return post.value.status === 1;
		}
		// 如果是他人的帖子，只要显示出来就可以评论（因为筛选时已经确保只显示审核通过的）
		return true;
	});
	
	// 修改提交评论函数
	const submitComment = async () => {
		if (!commentContent.value.trim()) return
		
		const userId = getUserId()
		if (!userId) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			})
			return
		}
		
		if (!canComment.value) {
			uni.showToast({
				title: '内容审核通过后才能评论',
				icon: 'none'
			})
			return
		}
		
		try {
			// 添加评论
			await db.collection('neighborhood_comments').add({
				user_id: userId,
				post_id: post.value._id,
				content: commentContent.value.trim(),
				create_time: Date.now()
			})
			
			// 先获取当前帖子的评论数
			const postResult = await db.collection('neighborhood_posts')
				.doc(post.value._id)
				.get()
			
			const currentCommentCount = postResult.data[0].comment_count || 0
			
			// 更新帖子评论数
			await db.collection('neighborhood_posts')
				.doc(post.value._id)
				.update({
					comment_count: currentCommentCount + 1
				})
			
			// 重置评论列表
			currentPage.value = 1
			hasMore.value = true
			comments.value = []
			await fetchComments()
			
			// 更新帖子评论数显示
			post.value.comment_count = (post.value.comment_count || 0) + 1
			
			// 清空输入框
			commentContent.value = ''
			
			uni.showToast({
				title: '评论成功',
				icon: 'success'
			})
		} catch (e) {
			console.error('评论失败:', e)
			uni.showToast({
				title: '评论失败',
				icon: 'none'
			})
		}
	}
	
	// 加载更多评论
	const loadMoreComments = () => {
		if (!loading.value && hasMore.value) {
			fetchComments()
		}
	}
	
	// 获取分类标签
	const getCategoryTag = (post) => {
		switch (post.category) {
			case '校园趣事':
				return `${post.school}`
			case '话题讨论':
				return `${post.topic}`
			case '兴趣专区':
				return `${post.interest}`
			default:
				return ''
		}
	}
	
	// 格式化时间
	const formatTime = (timestamp) => {
		const now = Date.now()
		const diff = now - timestamp
		
		if (diff < 60000) { // 小于1分钟
			return '刚刚'
		} else if (diff < 3600000) { // 小于1小时
			return `${Math.floor(diff / 60000)}分钟前`
		} else if (diff < 86400000) { // 小于24小时
			return `${Math.floor(diff / 3600000)}小时前`
		} else if (diff < 2592000000) { // 小于30天
			return `${Math.floor(diff / 86400000)}天前`
		} else {
			const date = new Date(timestamp)
			return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
		}
	}
	
	// 预览图片
	const previewImage = (images, index) => {
		uni.navigateTo({
			url: `/pages/image-preview/image-preview?current=${index}&urls=${encodeURIComponent(JSON.stringify(images))}`,
			animationType: 'fade-in'
		})
	}
	
	// 获取状态文本
	const getStatusText = (status) => {
		switch (status) {
			case 0:
				return '审核中';
			case 1:
				return '已通过';
			case 2:
				return '未通过';
			default:
				return '未知';
		}
	}
	
	// 获取状态样式类
	const getStatusClass = (status) => {
		switch (status) {
			case 0:
				return 'status-pending';
			case 1:
				return 'status-approved';
			case 2:
				return 'status-rejected';
			default:
				return '';
		}
	}
	
	// 添加检查帖子是否可以操作的函数
	const canInteract = (post) => {
		const userId = getUserId();
		// 如果是自己的帖子，需要审核通过才能操作
		if (post.user_id === userId) {
			return post.status === 1;
		}
		// 如果是他人的帖子，只要显示出来就可以操作（因为筛选时已经确保只显示审核通过的）
		return true;
	}
	
	// 修改点赞处理函数
	const handleLike = async () => {
		const userId = getUserId();
		if (!userId) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			});
			return;
		}
		
		if (!canInteract(post.value)) {
			uni.showToast({
				title: '内容审核通过后才能操作',
				icon: 'none'
			});
			return;
		}
		
		if (post.value.isLiked) {
			return;  // 如果已经点赞，直接返回，不允许取消点赞
		}
		
		try {
			// 先检查是否已经点赞
			const checkRes = await db.collection('neighborhood_likes')
				.where({
					user_id: userId,
					post_id: post.value._id
				})
				.get();
				
			if (checkRes.data.length > 0) {
				post.value.isLiked = true;
				return;
			}
			
			// 添加点赞记录
			await db.collection('neighborhood_likes').add({
				user_id: userId,
				post_id: post.value._id,
				create_time: Date.now()
			});
			
			// 更新帖子的点赞数
			await db.collection('neighborhood_posts').doc(post.value._id).update({
				like_count: post.value.like_count + 1
			});
			
			post.value.like_count = (post.value.like_count || 0) + 1;
			post.value.isLiked = true;
			
			uni.showToast({
				title: '点赞成功',
				icon: 'success'
			});
		} catch (e) {
			console.error('点赞失败:', e);
			uni.showToast({
				title: '点赞失败',
				icon: 'none'
			});
		}
	}
	
	// 修改转发处理函数
	const handleForward = () => {
		if (!canInteract(post.value)) {
			uni.showToast({
				title: '内容审核通过后才能操作',
				icon: 'none'
			});
			return;
		}
		
		uni.showActionSheet({
			itemList: ['分享给好友', '复制链接'],
			success: async (res) => {
				try {
					// 先获取当前帖子的转发数
					const postResult = await db.collection('neighborhood_posts')
						.doc(post.value._id)
						.get();
					
					const currentForwardCount = postResult.data[0].forward_count || 0;
					
					// 更新转发数
					await db.collection('neighborhood_posts')
						.doc(post.value._id)
						.update({
							forward_count: currentForwardCount + 1
						});
					
					post.value.forward_count = currentForwardCount + 1;
					
					if (res.tapIndex === 0) {
						// 分享给好友的逻辑
					} else if (res.tapIndex === 1) {
						// 复制链接的逻辑
						const shareTitle = post.value.title;
						const shareContent = post.value.content.length > 50 ? post.value.content.slice(0, 50) + '...' : post.value.content;
						const postType = post.value.category === '校园趣事' ? `${post.value.school}` : 
									   post.value.category === '话题讨论' ? `${post.value.topic}` : 
									   post.value.category === '兴趣专区' ? `${post.value.interest}` : '';
						
						// 使用通用的分享链接格式
						const shareLink = `https://duoweiaccount.com/share/post/${post.value._id}`;
						const shareText = `欢迎使用多维账本！\n【${postType}】${shareTitle}\n${shareContent}\n\n查看详情：${shareLink}`;
						
						uni.setClipboardData({
							data: shareText,
							success: () => {
								uni.showToast({
									title: '内容已复制',
									icon: 'success'
								});
							}
						});
					}
				} catch (e) {
					console.error('转发失败:', e);
					uni.showToast({
						title: '操作失败',
						icon: 'none'
					});
				}
			}
		});
	}
	
	onLoad((options) => {
		if (options.id) {
			fetchPostDetail(options.id).then(() => {
				// 只在帖子详情加载完成后再获取评论
				fetchComments()
			})
		}
	})
</script>

<style lang="scss" scoped>
.container {
	display: flex;
	flex-direction: column;
	height:calc(100vh - 33px);
	background: #f5f5f5;
}

.post-content {
	background: #fff;
	padding: 30rpx;
	margin-bottom: 20rpx;
	
	.user-info {
		display: flex;
		align-items: center;
		margin-bottom: 20rpx;
		
		.avatar {
			width: 80rpx;
			height: 80rpx;
			border-radius: 50%;
			margin-right: 20rpx;
		}
		
		.user-detail {
			flex: 1;
			
			.username {
				font-size: 32rpx;
				color: #333;
				font-weight: bold;
				display: block;
			}
			
			.post-time {
				font-size: 24rpx;
				color: #999;
			}
		}
		
		.status-tags {
			display: flex;
			gap: 10rpx;
			margin-right: 20rpx;
		}
		
		.status-tag {
			font-size: 24rpx;
			padding: 4rpx 12rpx;
			border-radius: 20rpx;
			
			&.status-pending {
				background-color: #ffd591;
				color: #873800;
			}
			
			&.status-approved {
				background-color: #b7eb8f;
				color: #135200;
			}
			
			&.status-rejected {
				background-color: #ffa39e;
				color: #820014;
			}

			&.my-post {
				background-color: #4B7BF5;
				color: #fff;
			}
		}
		
		.category-tag {
			font-size: 24rpx;
			color: #666;
			background: rgba(0, 0, 0, 0.05);
			padding: 4rpx 12rpx;
			border-radius: 8rpx;
		}
	}
	
	.title {
		font-size: 36rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 20rpx;
	}
	
	.content {
		font-size: 28rpx;
		color: #666;
		line-height: 1.6;
		margin-bottom: 20rpx;
	}
	
	.images {
		display: flex;
		flex-wrap: wrap;
		gap: 10rpx;
		margin-bottom: 20rpx;
		
		image {
			width: 220rpx;
			height: 220rpx;
			border-radius: 8rpx;
		}
	}
	
	.post-footer {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 20rpx 0;
		
		.emotions {
			display: flex;
			flex-wrap: wrap;
			gap: 16rpx;
			flex: 1;
			
			.emotion-tag {
				font-size: 24rpx;
				color: #666;
				background: rgba(255, 182, 193, 0.2);
				padding: 6rpx 20rpx;
				border-radius: 20rpx;
				transition: all 0.3s ease;
				border: 1rpx solid rgba(255, 182, 193, 0.5);
				
				&:nth-child(3n+1) {
					background: rgba(135, 206, 235, 0.2);
					border-color: rgba(135, 206, 235, 0.5);
				}
				
				&:nth-child(3n+2) {
					background: rgba(144, 238, 144, 0.2);
					border-color: rgba(144, 238, 144, 0.5);
				}
				
				&:hover {
					transform: scale(1.05);
					box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
				}
			}
		}
		
		.actions {
			display: flex;
			gap: 30rpx;
			
			.action-item {
				display: flex;
				align-items: center;
				gap: 8rpx;
				padding: 10rpx;
				
				&:active {
					opacity: 0.7;
				}
				
				.heart-icon, .forward {
					width: 40rpx;
					height: 40rpx;
					transition: all 0.3s ease;
					
					&:active {
						transform: scale(1.1);
					}
				}
				
				.count {
					font-size: 24rpx;
					color: #666;
					min-width: 30rpx;
				}
			}
		}
	}
}

.comments-section {
	flex: 1;
	display: flex;
	flex-direction: column;
	background: #fff;
	
	.comments-header {
		padding: 20rpx 30rpx;
		border-bottom: 1rpx solid #f0f0f0;
		
		.comments-title {
			font-size: 32rpx;
			font-weight: bold;
			color: #333;
		}
	}
	
	.comments-list {
		flex: 1;
		
		.comment-item {
			display: flex;
			padding: 20rpx 30rpx;
			border-bottom: 1rpx solid #f0f0f0;
			
			.comment-avatar {
				width: 60rpx;
				height: 60rpx;
				border-radius: 50%;
				margin-right: 20rpx;
			}
			
			.comment-content {
				flex: 1;
				
				.comment-header {
					display: flex;
					justify-content: space-between;
					align-items: center;
					margin-bottom: 8rpx;
					
					.comment-username {
						font-size: 28rpx;
						color: #333;
						font-weight: bold;
					}
					
					.comment-time {
						font-size: 24rpx;
						color: #999;
					}
				}
				
				.comment-text {
					font-size: 28rpx;
					color: #666;
					line-height: 1.5;
				}
			}
		}
	}
}

.comment-input-section {
	padding: 20rpx;
	background: #fff;
	border-top: 1rpx solid #f0f0f0;
	display: flex;
	align-items: center;
	gap: 20rpx;
	
	.comment-input {
		flex: 1;
		height: 72rpx;
		background: #f5f5f5;
		border-radius: 36rpx;
		padding: 0 30rpx;
		font-size: 28rpx;
		
		&:disabled {
			background: #f0f0f0;
			color: #999;
			
			&::placeholder {
				color: #999;
			}
		}
	}
	
	.submit-btn {
		width: 120rpx;
		height: 72rpx;
		background: #3dd169;
		color: #fff;
		border-radius: 36rpx;
		font-size: 28rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		transition: all 0.3s ease;
		
		&.disabled {
			background: #e0e0e0;
			color: #999;
			cursor: not-allowed;
			opacity: 0.8;
			box-shadow: none;
		}
		
		&:not(.disabled):active {
			transform: scale(0.95);
			opacity: 0.9;
		}
	}
}

.loading, .empty, .load-more, .no-more {
	text-align: center;
	padding: 30rpx;
	color: #999;
	font-size: 28rpx;
}
</style> 