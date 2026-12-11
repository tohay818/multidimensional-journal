<template>
	<view class="ellipase18"></view>
	<view class="ellipase41"></view>
	<view class="ellipase42"></view>
	<view class="ellipase44"></view>
	<view class="ellipase43"></view>
	<view class="empty"></view>
	<view class="title">{{ pageTitle }}</view>
	<image 
		:src="isShowingMyPosts ? '/static/button/back.svg' : '/static/button/my-posts.svg'" 
		:class="isShowingMyPosts ? 'back' : 'my-posts'" 
		@click="showMyPosts"
	></image>
	<image class="plus" src='/static/button/plus.svg' @click="plus"></image>
	<view class="classify">
		<view v-for="(item,index) in classes" @click="choose(index)" :class=chooseOrNot[index]>{{classes[index]}}</view>
	</view>
	<scroll-view scroll-y="true" class="sc" @scrolltolower="loadMore">
		<view class="item" v-for="post in posts" :key="post._id" @click="goToDetail(post._id)">
			<view class="box1">
				<view class="user-info">
					<view class="user-left">
						<image class="avatar" :src="post.avatar" mode="aspectFill"></image>
						<text class="username">{{ post.nickname }}</text>
						<text class="post-time">{{ formatTime(post.create_time) }}</text>
						<text v-if="post.user_id === getUserId()" class="status-tag my-post">我的</text>
						<text v-if="post.user_id === getUserId() || post.status !== 1" class="status-tag" :class="getStatusClass(post.status)">{{ getStatusText(post.status) }}</text>
					</view>
					<text class="category-tag">{{ getCategoryTag(post) }}</text>
				</view>
				<view class="content1">{{ post.title }}</view>
				<view class="content2">{{ getTruncatedContent(post.content) }}</view>
				<view class="images" v-if="post.images && post.images.length">
					<image 
						v-for="(img, index) in post.images" 
						:key="index" 
						:src="img" 
						mode="aspectFill"
						@click="previewImage(post.images, index)"
					></image>
				</view>
				<view class="emotions" v-if="post.emotions && post.emotions.length">
					<text 
						v-for="emotion in post.emotions" 
						:key="emotion" 
						class="emotion-tag"
					>{{ emotion }}</text>
				</view>
			</view>
			<view class="box2">
				<view class="action-item" @click.stop="handleLike(post)">
					<image 
						class="heart-icon" 
						:src="post.isLiked ? '/static/button/liked.svg' : '/static/button/unlike.svg'"
					></image>
					<text class="count">{{ post.like_count || 0 }}</text>
			</view>
				<view class="action-item" @click.stop="handleComment(post)">
					<image class="comment" src='/static/share/comment.svg'></image>
					<text class="count">{{ post.comment_count || 0 }}</text>
		</view>
				<view class="action-item" @click.stop="handleForward(post)">
					<image class="forward" src='/static/share/forward.svg'></image>
					<text class="count">{{ post.forward_count || 0 }}</text>
				</view>
			</view>
		</view>
		<view v-if="loading" class="loading">加载中...</view>
		<view v-if="!loading && posts.length === 0" class="empty">暂无内容，你来发表吧！</view>
		<view v-if="!loading && posts.length > 0" class="bottom-tip">没有更多啦，你来发表吧</view>
	</scroll-view>
	<popup :showOrNot="showPopup" @update:showOrNot="val => showPopup = val">
		<view class="add-dialog">
			<view class="dialog-header-share">
				<text class="dialog-title-share">发表内容</text>
				<text class="dialog-close-share" @click="closeDialog">×</text>
			</view>
			
			<text v-if="validationError" class="error-tip">{{ validationError }}</text>
			
			<view class="dialog-content">
				<view class="input-group">
					<text class="input-label">专栏</text>
				</view>

				<view class="category-tabs">
					<view 
						v-for="(category, index) in ['校园趣事', '话题讨论', '兴趣专区']" 
						:key="index"
						class="tab-item"
						:class="{ 'active': postForm.category === category }"
						@click="postForm.category = category"
					>
						{{ category }}
					</view>
				</view>

				<!-- 根据分类显示对应的选择器 -->
				<template v-if="postForm.category === '校园趣事'">
					<view class="input-group">
						<text class="input-label">学校</text>
						<view class="picker" @click="showSchoolSelection">
							<text class="picker-text">{{postForm.school || '请选择学校'}}</text>
						</view>
					</view>
				</template>
				
				<template v-if="postForm.category === '话题讨论'">
					<view class="input-group">
						<text class="input-label">话题</text>
						<view class="picker" @click="showTopicPicker = 'show'">
							<text class="picker-text">{{postForm.topic || '请选择或输入话题'}}</text>
						</view>
					</view>
				</template>
				
				<template v-if="postForm.category === '兴趣专区'">
					<view class="input-group">
						<text class="input-label">兴趣</text>
						<view class="picker" @click="showInterestPicker = 'show'">
							<text class="picker-text">{{postForm.interest || '请选择或输入兴趣'}}</text>
						</view>
					</view>
				</template>

				<view class="input-group">
					<text class="input-label">标题</text>
					<input
						v-model="postForm.title"
						class="title-input"
						placeholder="请输入标题"
						maxlength="100"
					/>
				</view>
				
				<view class="input-group">
					<text class="input-label">内容</text>
					<view class="content-input-container">
						<textarea
							v-model="postForm.content"
							class="content-input"
							placeholder="请输入内容"
							maxlength="5000"
						></textarea>
					</view>
					
					<view class="content-tools">
						<view 
							class="upload-button" 
							@click="chooseImage"
							v-if="postForm.images.length < 9"
						>
							<text class="upload-icon">+</text>
						</view>
						<view class="image-preview" v-if="postForm.images.length > 0">
							<view 
								v-for="(image, index) in postForm.images" 
								:key="index" 
								class="image-preview-item"
							>
								<image 
									:src="image" 
									mode="aspectFill" 
									class="preview-image"
									@click="previewImage(postForm.images, index)"
								/>
								<text 
									class="delete-image" 
									@click.stop="deleteImage(index)"
								>×</text>
							</view>
						</view>
					</view>
				</view>
				
				<view class="emotion-picker">
					<view class="emotion-title">选择情绪标签（最多三个）</view>
					<view class="emotion-tags2">
						<view 
							v-for="emotion in emotions" 
							:key="emotion" 
							class="emotion-tag2"
							:class="{ selected: postForm.emotions.includes(emotion) }"
							@click="selectEmotion(emotion)"
						>{{ emotion }}</view>
					</view>
				</view>
			</view>
			
			<view class="dialog-footer">
				<button 
					class="submit-btn" 
					:disabled="!!validationError"
					@click="handleSubmit"
				>发布</button>
			</view>
		</view>
	</popup>
	<popup v-model:showOrNot="showSchoolPicker">
		<view class="picker-container">
			<view class="picker-header">
				<text class="cancel-btn" @click="showSchoolPicker = 'hidden'">取消</text>
				<text class="header-title">学校</text>
				<text class="confirm-btn" @click="onSchoolSubmit">确认</text>
			</view>
			<view class="search-box">
				<view class="input-wrapper">
					<uni-icons type="search" size="16" color="#666"></uni-icons>
					<input 
						type="text" 
						v-model="schoolSearchKey" 
						placeholder="搜索学校" 
						class="search-input"
						confirm-type="search"
					/>
				</view>
			</view>
			<view class="picker-body">
				<scroll-view scroll-y class="scroll-view" style="height: 600rpx;">
					<view class="option-list">
						<view 
							class="option-item" 
							v-for="(option, index) in filteredUniversityOptions" 
							:key="index"
							@click="onSchoolConfirm(option)"
							:class="{ 'selected': option === postForm.school }"
						>
							{{option}}
						</view>
						<view v-if="schoolSearchKey && filteredUniversityOptions.length === 0" class="empty-tip">
							未找到相关学校，可以在底部手动输入
						</view>
					</view>
				</scroll-view>
			</view>
			<view class="picker-footer">
				<view class="input-wrapper">
					<input 
						type="text" 
						v-model="postForm.school"
						placeholder="未找到？在此手动输入" 
						class="search-input"
					/>
					<text class="clear-btn" @click="postForm.school = ''" v-if="postForm.school">清空</text>
					<text class="submit-btn" @click="onSchoolSubmit">确定</text>
				</view>
				<text v-if="schoolError" class="error-tip">{{schoolError}}</text>
			</view>
		</view>
	</popup>
	<popup v-model:showOrNot="showTopicPicker">
		<view class="picker-container">
			<view class="picker-header">
				<text class="cancel-btn" @click="showTopicPicker = 'hidden'">取消</text>
				<text class="header-title">话题</text>
				<text class="confirm-btn" @click="onTopicSubmit">确认</text>
			</view>
			<view class="search-box">
				<view class="input-wrapper">
					<uni-icons type="search" size="16" color="#666"></uni-icons>
					<input 
						type="text" 
						v-model="topicSearchKey" 
						placeholder="搜索话题" 
						class="search-input"
						confirm-type="search"
					/>
				</view>
			</view>
			<view class="picker-body">
				<scroll-view scroll-y class="scroll-view" style="height: 600rpx;">
					<view class="option-list">
						<view 
							class="option-item" 
							v-for="(option, index) in filteredTopicOptions" 
							:key="index"
							@click="onTopicConfirm(option)"
							:class="{ 'selected': option === postForm.topic }"
						>
							{{option}}
						</view>
						<view v-if="topicSearchKey && filteredTopicOptions.length === 0" class="empty-tip">
							未找到相关话题，可以在底部创建新话题
						</view>
					</view>
				</scroll-view>
			</view>
			<view class="picker-footer">
				<view class="input-wrapper">
					<input 
						type="text" 
						v-model="postForm.topic"
						placeholder="创建新话题" 
						class="search-input"
					/>
					<text class="clear-btn" @click="postForm.topic = ''" v-if="postForm.topic">清空</text>
					<text class="submit-btn" @click="onTopicSubmit">确定</text>
				</view>
			</view>
		</view>
	</popup>
	<popup v-model:showOrNot="showInterestPicker">
		<view class="picker-container">
			<view class="picker-header">
				<text class="cancel-btn" @click="showInterestPicker = 'hidden'">取消</text>
				<text class="header-title">兴趣</text>
				<text class="confirm-btn" @click="onInterestSubmit">确认</text>
			</view>
			<view class="search-box">
				<view class="input-wrapper">
					<uni-icons type="search" size="16" color="#666"></uni-icons>
					<input 
						type="text" 
						v-model="interestSearchKey" 
						placeholder="搜索兴趣" 
						class="search-input"
						confirm-type="search"
					/>
				</view>
			</view>
			<view class="picker-body">
				<scroll-view scroll-y class="scroll-view" style="height: 600rpx;">
					<view class="option-list">
						<view 
							class="option-item" 
							v-for="(option, index) in filteredInterestOptions" 
							:key="index"
							@click="onInterestConfirm(option)"
							:class="{ 'selected': option === postForm.interest }"
						>
							{{option}}
						</view>
						<view v-if="interestSearchKey && filteredInterestOptions.length === 0" class="empty-tip">
							未找到相关兴趣，可以在底部创建新兴趣
						</view>
					</view>
				</scroll-view>
			</view>
			<view class="picker-footer">
				<view class="input-wrapper">
					<input 
						type="text" 
						v-model="postForm.interest"
						placeholder="创建新兴趣" 
						class="search-input"
					/>
					<text class="clear-btn" @click="postForm.interest = ''" v-if="postForm.interest">清空</text>
					<text class="submit-btn" @click="onInterestSubmit">确定</text>
				</view>
			</view>
		</view>
	</popup>
</template>

<script setup>
	import { ref, onMounted, computed, watch } from 'vue';
	import { onLoad } from '@dcloudio/uni-app'
	import { getUserId, getToken } from '../../utils/auth.js'
	
	const classes = ['全部', '校园趣事', '话题讨论', '兴趣专区'];
	let chooseOrNot = ref(["classify-item-chosen", "classify-item", "classify-item", "classify-item"]);
	const posts = ref([]);
	const loading = ref(false);
	const currentPage = ref(1);
	const pageSize = 10;
	const selectedCategory = ref('全部');
	const db = uniCloud.databaseForJQL();  // 添加数据库实例
	
	// 添加发帖相关的响应式变量
	const showPopup = ref('hidden')
	const showSchoolPicker = ref('hidden')
	const showTopicPicker = ref('hidden')
	const showInterestPicker = ref('hidden')
	const schoolSearchKey = ref('')
	const topicSearchKey = ref('')
	const interestSearchKey = ref('')
	
	// 添加已有话题和兴趣的列表
	const existingTopics = ref([])
	const existingInterests = ref([])
	
	// 添加错误提示变量
	const schoolError = ref('')
	
	// 获取已有的话题和兴趣
	const fetchExistingOptions = async () => {
		try {
			// 获取已有话题（仅从已审核通过的帖子中获取）
			const topicResult = await db.collection('neighborhood_posts')
				.where({
					category: '话题讨论',
					topic: db.command.exists(true),
					status: 1  // 只获取审核通过的帖子
				})
				.field({ topic: true })
				.get()
			
			existingTopics.value = [...new Set(topicResult.data.map(item => item.topic))]
			
			// 获取已有兴趣（仅从已审核通过的帖子中获取）
			const interestResult = await db.collection('neighborhood_posts')
				.where({
					category: '兴趣专区',
					interest: db.command.exists(true),
					status: 1  // 只获取审核通过的帖子
				})
				.field({ interest: true })
				.get()
			
			existingInterests.value = [...new Set(interestResult.data.map(item => item.interest))]
		} catch (e) {
			console.error('获取已有选项失败:', e)
		}
	}
	
	// 修改表单数据结构
	const postForm = ref({
		title: '',
		content: '',
		images: [],
		category: '',
		emotions: [],
		school: '',
		topic: '',
		interest: ''
	})
	
	// 修改验证计算属性
	const validationError = computed(() => {
		if (!postForm.value.category) {
			return '请选择专栏分类'
		}
		if (!postForm.value.title.trim()) {
			return '请输入标题'
		}
		// 根据分类检查特定字段
		if (postForm.value.category === '校园趣事' && !postForm.value.school) {
			return '请选择学校'
		}
		if (postForm.value.category === '话题讨论' && !postForm.value.topic) {
			return '请选择或输入话题'
		}
		if (postForm.value.category === '兴趣专区' && !postForm.value.interest) {
			return '请选择或输入兴趣'
		}
		if (!postForm.value.content.trim()) {
			return '请输入内容'
		}
		if (!postForm.value.emotions || postForm.value.emotions.length === 0) {
			return '请选择至少一个情绪标签'
		}
		return '' // 没有错误
	})
	
	// 添加情绪标签数据
	const emotions = ref([
		'开心', '快乐', '兴奋', '满足', '感激', '悲伤',
		'沮丧', '焦虑', '烦躁', '愤怒', '平静', '放松',
		'期待', '担心', '困惑', '自豪', '失望', '惊喜',
		'寂寞', '无聊'
	])
	
	// 添加内容截断方法
	const getTruncatedContent = (content) => {
		if (!content) return '';
		if (content.length <= 500) return content;
		return content.slice(0, 500) + '...';
	}

	// 生命周期钩子
	onMounted(() => {
		fetchPosts();
		fetchExistingOptions();
	});
	
	// 添加onLoad生命周期处理函数
	onLoad((options) => {
		if (options.index !== undefined) {
			const index = parseInt(options.index);
			if (index >= 0 && index < classes.length) {
				choose(index);
			}
		}
	});
	
	const showMyPosts = () => {
		isShowingMyPosts.value = !isShowingMyPosts.value;
		currentPage.value = 1;
		posts.value = [];
		fetchPosts();
	}
	
	const plus = async () => {
		postForm.value.category = selectedCategory.value === '全部' ? '' : selectedCategory.value
		showPopup.value = 'show'
		
		// 如果选择的是校园趣事，尝试获取用户学校信息
		if (postForm.value.category === '校园趣事') {
			await fetchUserSchool()
		}
	}

	const choose = (choice) => {
		chooseOrNot.value = ["classify-item", "classify-item", "classify-item", "classify-item"];
		chooseOrNot.value[choice] = "classify-item-chosen";
		selectedCategory.value = classes[choice];
		currentPage.value = 1;
		posts.value = [];
		fetchPosts();
	}
	
	// 获取帖子列表
	const fetchPosts = async () => {
		const userId = getUserId();
		if (!userId) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			});
			return;
		}
		
		if (loading.value) return;
		loading.value = true;
		
		try {
			// 构建查询条件
			let whereCondition;
			
			if (isShowingMyPosts.value) {
				// 只显示自己的帖子
				whereCondition = {
					user_id: userId
				};
			} else {
				// 显示自己的所有帖子或其他人审核通过的帖子
				whereCondition = db.command.or([
					{
						user_id: userId
					},
					{
						user_id: db.command.neq(userId),
						status: 1
					}
				]);
			}
			
			// 添加分类筛选
			if (selectedCategory.value !== '全部') {
				whereCondition = db.command.and([
					whereCondition,
					{ category: selectedCategory.value }
				]);
			}
			
			// 获取帖子列表
			const result = await db.collection('neighborhood_posts')
				.where(whereCondition)
				.orderBy('create_time desc')
				.skip((currentPage.value - 1) * pageSize)
				.limit(pageSize)
				.get();
				
			// 如果没有数据，直接返回
			if (!result.data || result.data.length === 0) {
				posts.value = currentPage.value === 1 ? [] : posts.value;
				loading.value = false;
				return;
			}
			
			// 获取所有发帖用户的ID
			const userIds = [...new Set(result.data.map(post => post.user_id))];
			
			// 获取用户信息
			const userResult = await db.collection('users')
				.where({
					_id: db.command.in(userIds)
				})
				.field({
					_id: true,
					nickname: true,
					avatar: true  // 添加头像字段
				})
				.get();
				
			// 创建用户信息映射
			const userMap = new Map(userResult.data.map(user => [user._id, user]));
			
			// 检查当前用户是否点赞过
			const likeResults = await db.collection('neighborhood_likes')
				.where({
					user_id: userId,
					post_id: db.command.in(result.data.map(post => post._id))
				})
				.get();
				
			const likedPosts = new Set(likeResults.data.map(like => like.post_id));
			
			// 处理返回的数据
			const formattedPosts = result.data.map(post => ({
				...post,
				nickname: userMap.get(post.user_id)?.nickname || `用户${post.user_id.slice(-4)}`,
				avatar: userMap.get(post.user_id)?.avatar || '/static/default-avatar.png',
				isLiked: likedPosts.has(post._id),
				like_count: post.like_count || 0  // 确保like_count有默认值
			}));
			
			if (currentPage.value === 1) {
				posts.value = formattedPosts;
			} else {
				posts.value.push(...formattedPosts);
			}
		} catch (e) {
			console.error('获取帖子列表失败:', e);
			uni.showToast({
				title: '获取数据失败',
				icon: 'none'
			});
		} finally {
			loading.value = false;
		}
	}
	
	// 加载更多
	const loadMore = () => {
		if (!loading.value && posts.value.length >= pageSize) {
			currentPage.value++;
			fetchPosts();
		}
	}
	
	// 检查帖子是否可以操作（点赞、评论、转发）
	const canInteract = (post) => {
		const userId = getUserId();
		// 如果是自己的帖子，需要审核通过才能操作
		if (post.user_id === userId) {
			return post.status === 1;
		}
		// 如果是他人的帖子，只要显示出来就可以操作（因为筛选时已经确保只显示审核通过的）
		return true;
	}

	// 添加登录检查函数
	const checkLogin = () => {
		const userId = getUserId();
		if (!userId) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			});
			return false;
		}
		return true;
	}
	
	// 处理点赞
	const handleLike = async (post) => {
		if (!canInteract(post)) {
			uni.showToast({
				title: '内容审核通过后才能操作',
				icon: 'none'
			});
			return;
		}
		
		if (post.isLiked) {
			return;  // 如果已经点赞，直接返回，不允许取消点赞
		}
		
		// 获取用户ID
		const userId = getUserId();
		if (!userId) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			});
			return;
		}
		
		try {
			// 先检查是否已经点赞
			const checkRes = await db.collection('neighborhood_likes')
				.where({
					user_id: userId,
					post_id: post._id
				})
				.get();
				
			if (checkRes.data.length > 0) {
				post.isLiked = true;
				return;
			}
			
			// 添加点赞记录
			await db.collection('neighborhood_likes').add({
				user_id: userId,
				post_id: post._id,
				create_time: Date.now()
			});
			
			// 更新帖子的点赞数
			await db.collection('neighborhood_posts').doc(post._id).update({
				like_count: post.like_count + 1
			});
			
			post.like_count = (post.like_count || 0) + 1;
			post.isLiked = true;
			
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
	
	// 处理评论
	const handleComment = (post) => {
		if (!canInteract(post)) {
			uni.showToast({
				title: '内容审核通过后才能操作',
				icon: 'none'
			});
			return;
		}
		
		uni.navigateTo({
			url: `/pages/share/post-detail?id=${post._id}`,
			animationType: 'slide-in-right'
		});
	}
	
	// 处理转发
	const handleForward = (post) => {
		if (!canInteract(post)) {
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
						.doc(post._id)
						.get();
					
					const currentForwardCount = postResult.data[0].forward_count || 0;
					
					// 更新转发数
					await db.collection('neighborhood_posts')
						.doc(post._id)
						.update({
							forward_count: currentForwardCount + 1
						});
					
					post.forward_count = currentForwardCount + 1;
					
					if (res.tapIndex === 0) {
						// 分享给好友的逻辑
					} else if (res.tapIndex === 1) {
						// 复制链接的逻辑
						const shareTitle = post.title;
						const shareContent = post.content.length > 50 ? post.content.slice(0, 50) + '...' : post.content;
						const postType = post.category === '校园趣事' ? `${post.school}` : 
										post.category === '话题讨论' ? `${post.topic}` : 
										post.category === '兴趣专区' ? `${post.interest}` : '';
						
						// 使用通用的分享链接格式
						const shareLink = `https://duoweiaccount.com/share/post/${post._id}`;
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
	
	// 预览图片
	const previewImage = (images, index) => {
		// 使用 uni-app 的新窗体打开预览
		uni.navigateTo({
			url: `/pages/image-preview/image-preview?current=${index}&urls=${encodeURIComponent(JSON.stringify(images))}`,
			animationType: 'fade-in'
		})
	}
	
	// 格式化时间
	const formatTime = (timestamp) => {
		const now = Date.now();
		const diff = now - timestamp;
		
		if (diff < 60000) { // 小于1分钟
			return '刚刚';
		} else if (diff < 3600000) { // 小于1小时
			return `${Math.floor(diff / 60000)}分钟前`;
		} else if (diff < 86400000) { // 小于24小时
			return `${Math.floor(diff / 3600000)}小时前`;
		} else if (diff < 2592000000) { // 小于30天
			return `${Math.floor(diff / 86400000)}天前`;
		} else {
			const date = new Date(timestamp);
			return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
		}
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
	
	// 修改发帖函数
	const submitPost = async (postData) => {
		try {
			const db = uniCloud.database();
			const result = await db.collection('neighborhood_posts').add({
				...postData,
				status: 0,  // 默认待审核
				create_time: Date.now(),
				like_count: 0,
				comment_count: 0,
				forward_count: 0
			});
			
			uni.showToast({
				title: '发布成功，待审核',
				icon: 'success'
			});
			
			return result;
		} catch (e) {
			console.error('发布失败:', e);
			uni.showToast({
				title: '发布失败',
				icon: 'none'
			});
			throw e;
		}
	}
	
	// 选择情绪标签
	const selectEmotion = (emotion) => {
		const index = postForm.value.emotions.indexOf(emotion)
		if (index === -1) {
			// 最多选择3个情绪标签
			if (postForm.value.emotions.length >= 3) {
				uni.showToast({
					title: '最多选择3个情绪标签',
					icon: 'none'
				})
				return
			}
			postForm.value.emotions.push(emotion)
		} else {
			postForm.value.emotions.splice(index, 1)
		}
	}
	
	// 修改关闭弹窗函数
	const closeDialog = () => {
		showPopup.value = 'hidden'
		postForm.value = {
			title: '',
			content: '',
			images: [],
			category: '',
			emotions: [],
			school: '',
			topic: '',
			interest: ''
		}
	}
	
	// 选择图片
	const chooseImage = async () => {
		try {
			const res = await uni.chooseImage({
				count: 9 - postForm.value.images.length,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera']
			})
			
			postForm.value.images.push(...res.tempFilePaths)
		} catch (e) {
			console.error('选择图片失败:', e)
		}
	}
	
	// 删除图片
	const deleteImage = (index) => {
		postForm.value.images.splice(index, 1)
	}
	
	// 修改提交表单函数
	const handleSubmit = async () => {
		// 检查表单验证
		if (validationError.value) {
			uni.showToast({
				title: validationError.value,
				icon: 'none'
			})
			return
		}
		
		try {
			// 上传图片到云存储
			const uploadedImages = []
			for (let tempFile of postForm.value.images) {
				const uploadRes = await uniCloud.uploadFile({
					filePath: tempFile,
					cloudPath: `share/${Date.now()}-${Math.random().toString(36).slice(-6)}.${tempFile.split('.').pop()}`
				})
				uploadedImages.push(uploadRes.fileID)
			}
			
			await submitPost({
				title: postForm.value.title,
				content: postForm.value.content,
				images: uploadedImages,
				category: postForm.value.category,
				emotions: postForm.value.emotions,
				school: postForm.value.school,
				topic: postForm.value.topic,
				interest: postForm.value.interest,
				user_id: getUserId()
			})
			
			closeDialog()
			currentPage.value = 1
			posts.value = []
			fetchPosts()
		} catch (e) {
			console.error('发布失败:', e)
			uni.showToast({
				title: '发布失败',
				icon: 'none'
			})
		}
	}
	
	// 添加处理函数
	// 学校选择器相关
	const filteredUniversityOptions = computed(() => {
		if (!schoolSearchKey.value) return universityOptions
		return universityOptions.filter(option => 
			option.toLowerCase().includes(schoolSearchKey.value.toLowerCase())
		)
	})

	const onSchoolConfirm = (school) => {
		postForm.value.school = school
	}

	const onSchoolSubmit = () => {
		if (!postForm.value.school?.trim()) {
			schoolError.value = '请输入学校名称'
			return
		}
		schoolError.value = ''
		showSchoolPicker.value = 'hidden'
	}

	// 话题选择器相关
	const filteredTopicOptions = computed(() => {
		if (!topicSearchKey.value) return existingTopics.value
		return existingTopics.value.filter(option => 
			option.toLowerCase().includes(topicSearchKey.value.toLowerCase())
		)
	})

	const onTopicConfirm = (topic) => {
		postForm.value.topic = topic
	}

	const onTopicSubmit = () => {
		if (!postForm.value.topic) {
			uni.showToast({
				title: '请选择或输入话题',
				icon: 'none'
			})
			return
		}
		showTopicPicker.value = 'hidden'
	}

	// 兴趣选择器相关
	const filteredInterestOptions = computed(() => {
		if (!interestSearchKey.value) return existingInterests.value
		return existingInterests.value.filter(option => 
			option.toLowerCase().includes(interestSearchKey.value.toLowerCase())
		)
	})

	const onInterestConfirm = (interest) => {
		postForm.value.interest = interest
	}

	const onInterestSubmit = () => {
		if (!postForm.value.interest) {
			uni.showToast({
				title: '请选择或输入兴趣',
				icon: 'none'
			})
			return
		}
		showInterestPicker.value = 'hidden'
	}

	// 从 info.vue 导入学校列表
	const universityOptions = [
		'重庆大学','清华大学', '北京大学', '浙江大学', '复旦大学', '上海交通大学',
		'南京大学', '中国科学技术大学', '哈尔滨工业大学', '西安交通大学',
		'南开大学', '武汉大学', '华中科技大学', '中山大学', '同济大学',
		'四川大学', '北京航空航天大学', '东南大学', '天津大学', '华南理工大学',
		'中国人民大学', '北京师范大学', '山东大学', '厦门大学', '中南大学',
		'北京理工大学', '湖南大学', '大连理工大学', '东北大学',
		'兰州大学', '电子科技大学', '华东师范大学', '西北工业大学', '吉林大学'
	]

	// 添加监听
	watch(() => postForm.value.school, () => {
		schoolError.value = ''
	})

	// 添加显示选择器函数
	const showSchoolSelection = () => {
		schoolSearchKey.value = ''  // 清空搜索关键字
		showSchoolPicker.value = 'show'
	}

	// 添加获取用户学校信息的函数
	const fetchUserSchool = async () => {
		try {
			const userResult = await db.collection('users')
				.where({
					_id: getUserId()
				})
				.field({
					university: true
				})
				.get()
				
			if (userResult.data && userResult.data.length > 0 && userResult.data[0].university) {
				postForm.value.school = userResult.data[0].university
			}
		} catch (e) {
			console.error('获取用户学校信息失败:', e)
		}
	}

	// 监听分类变化
	watch(() => postForm.value.category, async (newCategory) => {
		if (newCategory === '校园趣事' && !postForm.value.school) {
			await fetchUserSchool()
		}
	})

	// 添加获取分类标签的方法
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

	// 添加响应式变量
	const isShowingMyPosts = ref(false);

	// 修改标题的计算属性
	const pageTitle = computed(() => {
		return isShowingMyPosts.value ? '我的投稿' : '社区分享';
	})

	// 在 script setup 中添加 goToDetail 函数
	const goToDetail = (postId) => {
		uni.navigateTo({
			url: `/pages/share/post-detail?id=${postId}`,
			animationType: 'slide-in-right'
		});
	}
</script>

<style lang="scss" scoped>
	.title{
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 100;
		display: block;
		margin:120rpx 0;
		text-align: center;
		font-size: 70rpx;
		font-weight: bold;
		font-family: 'PingFang SC';
		opacity: 1;
		background: transparent;
	}
	.ellipase18{
		position: fixed;
		z-index:0;
		width: 35vh;
		height: 35vh;
		left: -140rpx;
		right: 46.02%;
		top: -140rpx;
		bottom: 73.33%;
		background: #FACC5B;
		opacity:0.5;
		filter: blur(4px);
		border-radius: 100%;
		pointer-events: none;
	}
	.ellipase41{
		position: fixed;
		z-index:0;
		width: 45vh;
		height: 45vh;
		left: 43.32%;
		right: -140rpx;
		top: 150rpx;
		bottom: 44.3%;
		background: #DBE6F3;
		filter: blur(4px);
		border-radius: 100%;
		opacity: 0.5;
		pointer-events: none;
	}
	.ellipase42{
		position: fixed;
		z-index:0;
		width: 45vh;
		height: 45vh;
		left: -250rpx;
		right: 43.32%;
		top: 850rpx;
		background: #FACC5B;
		opacity: 0.5;
		filter: blur(4px);
		border-radius: 100%;
		pointer-events: none;
	}
	.ellipase44{
		position: fixed;
		z-index:0;
		width: 20vh;
		height: 20vh;
		left: -100rpx;
		top: 440rpx;
		bottom: 65.61%;
		border: 35rpx solid #FFFFFF;
		border-radius: 100%;
		filter: drop-shadow(0px 4px 4px rgba(0, 0, 0, 0.25));
		opacity: 0.5;
		pointer-events: none;
	}
	.ellipase43{
		width: 32vh;
		height: 32vh;
		position: fixed;
		z-index:0;
		right: 30rpx;
		top: 42.46%;
		bottom: 36.32%;
		border: 35rpx solid #FFFFFF;
		filter: drop-shadow(0px 4px 4px rgba(0, 0, 0, 0.25));
		border-radius: 100%;
		opacity:0.5;
		pointer-events: none;
	}
	.empty{
		height:10px;
	}
	.back{
		position: fixed;
		top: 110rpx;
		left: 15rpx;
		width: 100rpx;
		height: 100rpx;
		z-index: 101;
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
	.classify{
		position: fixed;
		top: 240rpx;
		left: 0;
		right: 0;
		z-index: 100;
		height:100rpx;
		width:100%;
		margin-bottom: 20rpx;
		opacity: 1;
		display:flex;
		flex-direction: row;
		flex-wrap: nowrap;
		background: linear-gradient(270deg, rgba(190, 242, 253, 0.6) 41.5%, rgba(135, 179, 204, 0.6) 100%);
		.classify-item{
			margin:10rpx 5rpx;
			flex:1;
			color: #37aa74;
			font-family: 'PingFang SC';
			font-weight: bolder;
			font-size: 35rpx;
			line-height: 80rpx;
			text-align: center;
			opacity:1;
		}
		.classify-item-chosen{
			margin:10rpx 5rpx;
			flex:1;
			font-family: 'PingFang SC';
			font-weight: normal;
			font-size: 35rpx;
			line-height: 80rpx;
			text-align: center;
			border-radius:24rpx;
			color:#000;
			background-color: #FFF;
			box-shadow: 0px 4px 4px rgba(0, 0, 0, 0.25);
		}
	}
	.sc{
		margin-top: 300rpx;
		display:flex;
		height:calc(100vh - 400rpx);
		box-sizing: border-box;
		padding: 0 30rpx;
		flex-direction: column;
	}
	.item{
		background: linear-gradient(180deg, rgba(255, 251, 251, 0.95) 0%, rgba(155, 182, 236, 0.95) 67%);
		opacity: 0.85;
		box-shadow: 0px 4px 4px rgba(0, 0, 0, 0.25);
		border-radius: 14rpx;
		margin-bottom:15rpx;
		.dislike{
			position: absolute;
			top: 15rpx;
			right: 10rpx;
			width: 40rpx;
			height: 40rpx;
			border-radius:40rpx;
		}
		.box1{
			display: flex;
			flex-direction: column;
			justify-content: flex-start;
			align-items: flex-start;
			padding: 10px 10px;
			.user-info {
				display: flex;
				align-items: center;
				margin-bottom: 10rpx;
				width: 100%;
				justify-content: space-between;
				
				.user-left {
					display: flex;
					align-items: center;
					
					.avatar {
						width: 60rpx;
						height: 60rpx;
						border-radius: 50%;
						margin-right: 10rpx;
					}
					
					.username {
						font-size: 28rpx;
						color: #333;
						margin-right: 10rpx;
					}
					
					.post-time {
						font-size: 24rpx;
						color: #999;
					}
				}
				
				.category-tag {
					font-size: 24rpx;
					color: #666;
					background: rgba(255, 255, 255, 0.8);
					padding: 4rpx 12rpx;
					border-radius: 8rpx;
					margin-left: auto;
					max-width: 180rpx;
					white-space: nowrap;
					overflow: hidden;
					text-overflow: ellipsis;
					display: inline-block;
				}
			}
			.content1{
				font-size: 32rpx;
				font-weight: bold;
				color: #333;
				margin-bottom: 10rpx;
			}
			.content2{
				font-size: 28rpx;
				color: #666;
				margin-bottom: 10rpx;
				white-space: pre-wrap;
				word-break: break-all;
			}
			.images {
				display: flex;
				flex-wrap: wrap;
				gap: 10rpx;
				
				image {
					width: 200rpx;
					height: 200rpx;
					border-radius: 8rpx;
				}
			}
			.emotions {
				display: flex;
				flex-wrap: wrap;
				gap: 10rpx;
				margin-top: 10rpx;
				
				.emotion-tag {
					font-size: 24rpx;
					color: #666;
					background: rgba(255, 182, 193, 0.7);
					padding: 6rpx 20rpx;
					border-radius: 20rpx;
					transition: all 0.3s ease;
					border: 1rpx solid rgba(255, 182, 193, 0.5);
					
					&:nth-child(3n+1) {
						background: rgba(135, 206, 235, 0.7);
						border-color: rgba(135, 206, 235, 0.5);
					}
					
					&:nth-child(3n+2) {
						background: rgba(144, 238, 144, 0.7);
						border-color: rgba(144, 238, 144, 0.5);
					}
					
					&:hover {
						transform: scale(1.05);
						box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
					}
				}
			}
		}
		.box2{
			display: flex;
			flex-direction: row;
			padding: 20rpx;
			justify-content: flex-end;
			align-items: center;
			border-top: 1rpx solid rgba(0, 0, 0, 0.1);
			
			.action-item {
				display: flex;
				align-items: center;
				padding: 10rpx 20rpx;
				gap: 8rpx;
				
				&:active {
					opacity: 0.7;
				}
				
				.heart-icon {
					width: 40rpx;
				height: 40rpx;
					transition: all 0.3s ease;
					
					&:active {
						transform: scale(1.1);
					}
				}
				
				.comment, .forward {
					width: 40rpx;
				height: 40rpx;
				}
				
				.count {
					font-size: 24rpx;
					color: #666;
					min-width: 30rpx;
				}
			}
		}
	}        
	.loading, .error, .empty, .bottom-tip {
		text-align: center;
		padding: 20rpx;
		color: #999;
		font-size: 28rpx;
	}
	.status-tag {
		font-size: 24rpx;
		padding: 4rpx 12rpx;
		border-radius: 20rpx;
		margin-left: 10rpx;
		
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
	.add-dialog {
		width: 100%;
		background: #FFF;
		border-radius: 20rpx;
		overflow: hidden;
		position: relative;
		box-sizing: border-box;
		
		.dialog-header-share {
			padding: 40rpx 30rpx;
			display: flex;
			justify-content: center;
			align-items: center;
			border-bottom: 1rpx solid #EEE;
			box-sizing: border-box;
			position: relative;
			
			.dialog-title-share {
				font-size: 36rpx;
				font-weight: bold;
				color: #333;
				text-align: center;
			}
			
			.dialog-close-share {
				position: absolute;
				right: 30rpx;
				top: 50%;
				transform: translateY(-50%);
				font-size: 48rpx;
				color: #999;
				padding: 20rpx;
				line-height: 1;
			}
		}
		
		.dialog-content {
			padding: 30rpx;
			max-height: 60vh;
			overflow-y: auto;
			overflow-x: hidden;
			box-sizing: border-box;
			width: 100%;
			
			.category-tabs {
				display: flex;
				justify-content: space-between;
				background: #F8F8F8;
				border-radius: 12rpx;
				padding: 10rpx;
				margin-bottom: 30rpx;
				
				.tab-item {
					flex: 1;
					text-align: center;
					padding: 16rpx 0;
					font-size: 28rpx;
					color: #666;
					border-radius: 8rpx;
					transition: all 0.3s;
					
					&.active {
						background: #3dd169;
						color: #FFF;
					}
					
					&:active {
						opacity: 0.8;
					}
				}
			}

			.input-group {
				margin-bottom: 30rpx;
				
				.input-label {
					display: block;
					margin-bottom: 10rpx;
					font-size: 28rpx;
					color: #333;
					font-weight: bold;
				}
				
				.title-input {
					width: 100%;
					height: 80rpx;
					background: #F8F8F8;
					border-radius: 12rpx;
					padding: 0 20rpx;
					font-size: 28rpx;
					box-sizing: border-box;
				}
				
				.content-input-container {
					background: #F8F8F8;
					border-radius: 12rpx;
					padding: 20rpx;
					position: relative;
					margin-bottom: 20rpx;
					
					.content-input {
						width: 100%;
						height: 400rpx;
						font-size: 28rpx;
						background: transparent;
					}
				}
			}
			
			.content-tools {
				display: flex;
				flex-direction: column;
				align-items: flex-start;
				margin-top: 20rpx;
				
				.upload-button {
					width: 60rpx;
					height: 60rpx;
					border: 2rpx dashed #999;
					border-radius: 12rpx;
					display: flex;
					justify-content: center;
					align-items: center;
					margin-left: 20rpx;
					
					.upload-icon {
						font-size: 60rpx;
						color: #999;
						font-weight: 300;
					}
					
					&:active {
						opacity: 0.8;
					}
				}
				
				.image-preview {
					display: flex;
					flex-wrap: wrap;
					gap: 20rpx;
					width: 100%;
					margin-top: 20rpx;
					padding: 0 20rpx;
					box-sizing: border-box;
					
					.image-preview-item {
						width: calc((100% - 40rpx) / 3);  // 每行三个图片，减去两个间隔的宽度
						position: relative;
						border-radius: 12rpx;
						overflow: hidden;
						aspect-ratio: 1;  // 保持正方形
						
						.preview-image {
							width: 100%;
							height: 100%;
							object-fit: cover;
						}
						
						.delete-image {
							position: absolute;
							top: 6rpx;
							right: 6rpx;
							width: 40rpx;
				height: 40rpx;
							background: rgba(0, 0, 0, 0.4);
							color: #fff;
							border-radius: 50%;
							display: flex;
							align-items: center;
							justify-content: center;
							font-size: 32rpx;
							z-index: 2;
						}
					}
				}
			}
		}
		
		.dialog-footer {
			padding: 30rpx;
			display: flex;
			border-top: 1rpx solid #EEE;
			
			button.submit-btn {
				flex: 1;
				height: 80rpx;
				line-height: 80rpx;
				border-radius: 40rpx;
				font-size: 32rpx;
				text-align: center;
				background: #3dd169;
				color: #FFF;
				transition: all 0.3s ease;
				
				&[disabled] {
					background: #e0e0e0;
					color: #999;
					cursor: not-allowed;
					opacity: 0.8;
					box-shadow: none;
				}
				
				&:not([disabled]):active {
					opacity: 0.8;
					transform: scale(0.98);
				}
			}
		}
	}        
	.emotion-picker {
		.emotion-title {
			font-size: 28rpx;
			color: #333;
			font-weight: bold;
			margin-bottom: 20rpx;
		}
		
		.emotion-tags {
			display: flex;
			flex-wrap: wrap;
			gap: 16rpx;
			
			.emotion-tag {
				font-size: 24rpx;
				color: #666;
				background: rgba(255, 182, 193, 0.7);
				padding: 6rpx 20rpx;
				border-radius: 20rpx;
				transition: all 0.3s ease;
				border: 1rpx solid rgba(255, 182, 193, 0.5);
				
				&:nth-child(3n+1) {
					background: rgba(135, 206, 235, 0.7);
					border-color: rgba(135, 206, 235, 0.5);
				}
				
				&:nth-child(3n+2) {
					background: rgba(144, 238, 144, 0.7);
					border-color: rgba(144, 238, 144, 0.5);
				}
				
				&.selected {
					background: #3dd169;
					color: #fff;
					border-color: #3dd169;
				}
				
				&:active {
					transform: scale(1.05);
					box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
				}
			}
		}
		.emotion-tags2 {
			display: flex;
			flex-wrap: wrap;
			gap: 16rpx;
			flex: 1;
			
			.emotion-tag2 {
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
				
				&.selected {
					background: #3dd169;
					color: #fff;
					border-color: #3dd169;
				}
				
				&:active {
					transform: scale(1.05);
					box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
				}
			}
		}
	}        
	.bottom-tip {
		margin: 30rpx 0;
		color: #666;
		font-size: 32rpx;
	}

	.error-tip {
		color: #ff4d4f;
		font-size: 24rpx;
		display: inline-block;
		width: 100%;
		text-align: center;
	}

	.picker {
		flex: 1;
		background: #F8F8F8;
		border-radius: 12rpx;
		padding: 20rpx;
		margin-top: 10rpx;
		
		.picker-text {
			font-size: 28rpx;
			color: #333;
			
			&:empty::before {
				content: attr(placeholder);
				color: #999;
			}
		}
	}

	.picker-container {
		background: #FFF;
		border-radius: 20rpx 20rpx 0 0;
		overflow: hidden;
		
		.picker-header {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 30rpx;
			border-bottom: 1rpx solid #EEE;
			
			.header-title {
				font-size: 32rpx;
				font-weight: bold;
				color: #333;
			}
			
			.cancel-btn, .confirm-btn {
				font-size: 28rpx;
				padding: 10rpx 20rpx;
			}
			
			.cancel-btn {
				color: #999;
			}
			
			.confirm-btn {
				color: #3dd169;
			}
		}
	}
</style>