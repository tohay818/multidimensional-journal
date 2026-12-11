<template>
	<statusBar style="background-color: #35a100;">
		<image src='/static/button/plus.svg' class="plus" @click="plusss"></image>
		<image src='/static/button/my-posts.svg' class="my-posts" @click="showMyPosts"></image>
		
		<!-- 固定的标题部分 -->
		<view class="header">
			<view class="box0"></view>
			<view class="box1">大学生</view>
			<view class="box1">热梗排名</view>
		</view>
		
		<!-- 可滚动的内容部分 -->
		<view class="content">
			<scroll-view scroll-y class="box3">
				<view v-for="(meme, index) in topMemes" :key="meme._id" class="meme-item">
					<template v-if="index < 3">
						<image class="paiming" :src="'/static/share/top' + (index + 1) + (index + 1) + (index + 1) + '.svg'"></image>
					</template>
					<template v-else>
						<view class="rank-number">{{ index + 1 }}</view>
					</template>
					<view class="zhuyaoneirong">
						{{meme.content}}
						<view v-if="meme.isOwn" class="own-tag">我的</view>
					</view>
					<view class="liulanren" :class="{ 'liked': meme.isLiked }" @click="handleLike(meme)">
						<image :src="meme.isLiked ? '/static/button/liked.svg' : '/static/button/unlike.svg'" class="like-icon"></image>
						<text>{{meme.likes}}</text>
					</view>
				</view>
				<!-- 添加底部提示 -->
				<view class="bottom-tip">
					<text>没有更多了，你来发布吧！</text>
				</view>
			</scroll-view>
		</view>
	</statusBar>
	
	<popup v-model:showOrNot="popupState">
		<view class="popup-content">
			<view class="popup-title">发布新热梗</view>
			<input type="text" v-model="newMeme" class="popup-input" placeholder="请输入热梗内容"/>
			<view v-if="inputError" class="input-error">{{inputError}}</view>
			<view class="popup-buttons">
				<button @click="cancelUpload" class="popup-btn cancel-btn">取消</button>
				<button @click="confirmUpload" class="popup-btn confirm-btn">发布</button>
			</view>
		</view>
	</popup>
	
	<popup v-model:showOrNot="myPostsPopupState">
		<view class="popup-content">
			<view class="popup-title">我的投稿</view>
			<scroll-view scroll-y class="my-posts-list">
				<view v-for="post in myPosts" :key="post._id" class="my-post-item">
					<view class="post-content">{{post.content}}</view>
					<view class="post-status" :class="post.status">
						{{statusText[post.status]}}
					</view>
				</view>
				<view v-if="myPosts.length === 0" class="no-posts">
					还没有发布过热梗哦
				</view>
			</scroll-view>
			<button @click="closeMyPosts" class="popup-btn confirm-btn">关闭</button>
		</view>
	</popup>
</template>

<script setup>
	import { ref, computed, onMounted, watch } from 'vue';
	import { getUserId, getToken } from '../../utils/auth.js'
	
	let memes = ref(Array.from({ length: 10 }, () => ({ content: "等待加载", likes: "..." })));//默认数据
	const isLoading = ref(true); // 添加加载状态
	const newMeme = ref(''); // 新增：用于存储输入的热梗内容
	const popupVisible = ref(false);
	const db = uniCloud.databaseForJQL();
	const topMemes = ref([]);
	const myPostsPopupVisible = ref(false);
	const myPosts = ref([]);
	const statusText = {
		pending: '审核中',
		approved: '已通过',
		rejected: '未通过'
	};
	const inputError = ref('');
	
	onMounted(() => {
		fetchTopMemes();
	});
	
	db.collection('memes').get().then(res => {
		memes.value = res.data;
		isLoading.value = false; // 数据加载完成
	}).catch(err => {
		console.error('获取数据出错：', err);
		uni.showModal({
			title: '错误',
			content: err.message || '获取数据失败',
			showCancel: false
		})
	})
	
	// 获取热梗排行榜数据
	const fetchTopMemes = async () => {
		try {
			const userId = uni.getStorageSync('userId') || 'anonymous';
			
			// 获取所有已通过审核的热梗
			const res = await db.collection('memes')
				.where({
					status: 'approved'
				})
				.orderBy('likes', 'desc')
				.get();
				
			// 获取用户的点赞记录
			const likesRes = await db.collection('memes_likes')
				.where({
					user_id: userId
				})
				.get();
				
			// 创建用户点赞记录的集合，方便查找
			const userLikes = new Set(likesRes.data.map(like => like.meme_id));
			
			// 为每个热梗添加点赞状态
			topMemes.value = res.data.map(meme => ({
				...meme,
				isLiked: userLikes.has(meme._id),
				isOwn: meme.user_id === userId
			}));
		} catch (e) {
			console.error(e);
			uni.showToast({
				title: '获取数据失败',
				icon: 'error'
			});
		}
	}
	
	const handleLike = async (meme) => {
		if (!getToken()) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			});
			return;
		}
		
		if (meme.isLiked) {
			return;
		}
		
		try {
			// 先检查是否已经点赞
			const checkRes = await db.collection('memes_likes')
				.where({
					user_id: getUserId(),
					meme_id: meme._id
				})
				.get();
				
			if (checkRes.data.length > 0) {
				meme.isLiked = true;
				return;
			}
			
			// 添加点赞记录
			await db.collection('memes_likes').add({
				user_id: getUserId(),
				meme_id: meme._id,
				create_time: Date.now()
			});
			
			// 更新梗的点赞数
			await db.collection('memes').doc(meme._id).update({
				likes: meme.likes + 1
			});
			
			meme.likes++;
			meme.isLiked = true;
			
			uni.showToast({
				title: '点赞成功',
				icon: 'success'
			});
		} catch (e) {
			console.error('点赞失败：', e);
			uni.showToast({
				title: '点赞失败',
				icon: 'none'
			});
		}
	}
	
	const plusss = () => {
		newMeme.value = '';
		inputError.value = '';
		popupVisible.value = true;
	}

	const cancelUpload = () => {
		popupVisible.value = false;
	}

	const confirmUpload = () => {
		if (!newMeme.value.trim()) {
			inputError.value = '请输入热梗内容';
			return;
		}
		
		inputError.value = '';
		db.collection('memes').add({
			content: newMeme.value,
			likes: 0,
			status: 'pending',
			create_time: Date.now(),
			user_id: uni.getStorageSync('userId') || 'anonymous'
		}).then(() => {
			uni.showToast({
				title: '发布成功,待审核',
				icon: 'success'
			});
			popupVisible.value = false;
			fetchMyPosts();
		}).catch(err => {
			console.error('添加失败：', err);
			uni.showToast({
				title: '发布失败',
				icon: 'error'
			});
		});
	}

	const popupState = computed({
		get: () => popupVisible.value ? 'show' : 'hidden',
		set: (val) => {
			popupVisible.value = val === 'show'
		}
	})

	const myPostsPopupState = computed({
		get: () => myPostsPopupVisible.value ? 'show' : 'hidden',
		set: (val) => {
			myPostsPopupVisible.value = val === 'show'
		}
	})

	const showMyPosts = async () => {
		await fetchMyPosts();
		myPostsPopupVisible.value = true;
	}

	const fetchMyPosts = async () => {
		try {
			const userId = uni.getStorageSync('userId') || 'anonymous';
			const res = await db.collection('memes')
				.where({
					user_id: userId
				})
				.orderBy('create_time', 'desc')
				.get();
			
			myPosts.value = res.data;
		} catch (e) {
			console.error('获取投稿失败：', e);
			uni.showToast({
				title: '获取投稿失败',
				icon: 'none'
			});
		}
	}

	const closeMyPosts = () => {
		myPostsPopupVisible.value = false;
	}

	// 添加对 newMeme 的监听
	watch(newMeme, (newVal) => {
		if (newVal.trim()) {
			inputError.value = '';
		}
	});
</script>

<style lang="scss" scoped>
	.header {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 100;
		background-color: #35a100;
	}
	
	.content {
		box-sizing: border-box;
		position: fixed;
		top: 410rpx;  /* 根据标题高度调整 */
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 99;
	}
	
	.box0 {
		background-color: #35a100;
		box-sizing: border-box;
		height: calc(50rpx + 33px);
		width: 100%;
	}
	
	.box1 {
		background-color: #35a100;
		color: #ffffff;
		text-align: center;
		font-size: 88rpx;
		height: 180rpx;
	}
	
	.box3 {
		background-color: hotpink;
		height: 100%;
		padding-top:80rpx;
		box-sizing: border-box;
	}
	
	.meme-item {
		background: linear-gradient(0deg, rgba(248, 245, 244, 0.71) 24%, rgba(241, 135, 68, 0.71) 100%);
		display: flex;
		overflow: visible;
		margin: 30rpx 30rpx 0;
		border-radius: 44rpx;
		align-items: stretch;
		min-height: 120rpx;
	}
	.rank-number {
		width: 60rpx;
		height: 60rpx;
		background: #FF6B6B;
		color: #FFF;
		border-radius: 30rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 32rpx;
		font-weight: bold;
		margin: 0 20rpx;
	}
	.paiming {
		display: inline-block;
		height: 100rpx;
		width: 100rpx;
		position: relative;
		top: -35rpx;
		left: 20rpx;
	}
	.zhuyaoneirong {
		flex: 1;
		text-align: left;
		line-height: 1.5;
		padding: 20rpx 30rpx;
		position: relative;
		word-break: break-all;
		white-space: normal;
		min-height: 82rpx;
		display: flex;
		align-items: center;
		
		.own-tag {
			position: absolute;
			top: 10rpx;
			right: -30rpx;
			background-color: #4B7BF5;
			color: #fff;
			font-size: 20rpx;
			padding: 4rpx 12rpx;
			border-radius: 20rpx;
			line-height: normal;
		}
	}
	.liulanren {
		display: flex;
		align-items: center;
		gap: 8rpx;
		padding: 0 30rpx;
		transition: all 0.3s;
		
		.like-icon {
			width: 40rpx;
			height: 40rpx;
			transition: all 0.3s;
		}
		
		text {
			color: #666;
			font-size: 28rpx;
		}
		
		&.liked {
			.like-icon {
				transform: scale(1.1);
			}
			
			text {
				color: #FF6B6B;
				font-weight: bold;
			}
		}
		
		&:active {
			transform: scale(0.95);
		}
	}
	
	.popup-content {
		box-sizing: border-box;
		background-color: #fff;
		padding: 30rpx;
		border-radius: 20rpx;
		width: 100%;
	}
	
	.popup-title {
		font-size: 36rpx;
		font-weight: bold;
		text-align: center;
		margin-bottom: 30rpx;
		color: #333;
	}
	
	.popup-input {
		width: 100%;
		box-sizing: border-box;
		height: 80rpx;
		border: 2rpx solid #ddd;
		border-radius: 10rpx;
		padding: 0 20rpx;
		margin-bottom: 30rpx;
		font-size: 28rpx;
	}
	
	.popup-buttons {
		display: flex;
		justify-content: space-between;
		gap: 20rpx;
	}
	
	.popup-btn {
		flex: 1;
		height: 80rpx;
		line-height: 80rpx;
		text-align: center;
		border-radius: 10rpx;
		font-size: 32rpx;
	}
	
	.cancel-btn {
		background-color: #f5f5f5;
		color: #666;
	}
	
	.confirm-btn {
		background-color: #35a100;
		color: #fff;
	}
	
	.bottom-tip {
		text-align: center;
		padding: 70rpx 0;
		color: #888;
		font-size: 40rpx;
	}
	
	.my-posts {
		position: fixed;
		top: calc(60rpx + 33px);
		left: 30rpx;
		width: 70rpx;
		height: 70rpx;
		z-index: 101;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: #97b5f2;
		box-shadow: 0px 4px 8px 3px rgba(0, 0, 0, 0.15), 0px 1px 3px rgba(0, 0, 0, 0.3);
		border-radius: 12px;
	}
	
	.plus {
		position: fixed;
		top: calc(60rpx + 33px);
		right: 30rpx;
		width: 80rpx;
		height: 80rpx;
		z-index: 101;
		
		image {
			width: 50rpx;
			height: 50rpx;
		}
		
		&:active {
			transform: scale(0.95);
		}
	}
	
	.my-posts-list {
		max-height: 800rpx;
		margin: 20rpx 0;
	}
	
	.my-post-item {
		padding: 20rpx;
		border-bottom: 1px solid #eee;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	
	.post-content {
		flex: 1;
		margin-right: 20rpx;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 500rpx;
		font-size: 28rpx;
		color: #333;
	}
	
	.post-status {
		font-size: 24rpx;
		padding: 4rpx 16rpx;
		border-radius: 20rpx;
		
		&.pending {
			background-color: #FFA500;
			color: #fff;
		}
		
		&.approved {
			background-color: #4CAF50;
			color: #fff;
		}
		
		&.rejected {
			background-color: #FF5252;
			color: #fff;
		}
	}
	
	.no-posts {
		text-align: center;
		color: #999;
		padding: 40rpx 0;
	}
	
	.input-error {
		color: #ff4444;
		font-size: 24rpx;
		margin: -20rpx 0 20rpx 10rpx;
		height: 24rpx;
	}
</style>