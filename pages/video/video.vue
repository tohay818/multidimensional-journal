<template>
	<view class="container">
		<view class="nav-bar">
			
		</view>
		
		<video 
			v-if="videoSrc"
			:src="videoSrc"
			autoplay
			controls
			class="video"
			@error="handleVideoError"
			@loadedmetadata="handleVideoLoaded"
			:initial-time="0"
			:show-center-play-btn="true"
			:enable-progress-gesture="true"
			:show-fullscreen-btn="true"
		></video>
		
		<view class="error-tip" v-if="showError">
			{{ errorMessage }}
		</view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const videoSrc = ref('')
const showError = ref(false)
const errorMessage = ref('')

onMounted(() => {
	const pages = getCurrentPages()
	const page = pages[pages.length - 1]
	const src = page.$page.options.src
	if (src) {
		videoSrc.value = decodeURIComponent(src)
	} else {
		showError.value = true
		errorMessage.value = '未指定视频源'
	}
})

const handleVideoLoaded = () => {
	showError.value = false
}

const handleVideoError = (err) => {
	console.error('视频播放错误详情:', err)
	showError.value = true
	errorMessage.value = '视频加载失败，请确保视频文件存在且格式正确'
}

</script>

<style lang="scss" scoped>
.container {
	width: 100%;
	height: 100vh;
	background-color: #000;
	display: flex;
	flex-direction: column;
	position: relative;
}

.nav-bar {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	height: 88rpx;
	padding-top: var(--status-bar-height);
	background: rgba(0, 0, 0, 0.5);
	z-index: 100;
	
}

.video {
	width: 100%;
	flex: 1;
	object-fit: contain;
}

.error-tip {
	position: fixed;
	left: 50%;
	top: 50%;
	transform: translate(-50%, -50%);
	background: rgba(0, 0, 0, 0.7);
	color: #fff;
	padding: 20rpx 40rpx;
	border-radius: 8rpx;
	font-size: 28rpx;
	text-align: center;
	max-width: 80%;
}
</style> 