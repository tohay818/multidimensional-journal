<template>
	<view class="ocr">
		<!-- 主要记账按钮 -->
		<view class="add-btn" @click="chooseImage">
			<text style="color:#fff">拍照识别</text>
		</view>
	</view>
</template>

<script setup>
// 选择图片
const chooseImage = async () => {
	try {
		const { tempFilePaths } = await uni.chooseImage({
			count: 1,
			sourceType: ['camera', 'album'],
			sizeType: ['compressed']
		})
		
		// 显示加载提示
		uni.showLoading({
			title: '正在识别中...'
		})
		
		console.log('选择的图片路径:', tempFilePaths[0])
		
		// 上传图片到云存储
		const uploadResult = await uniCloud.uploadFile({
			filePath: tempFilePaths[0],
			cloudPath: `ocr/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`
		})
		
		console.log('上传结果:', uploadResult)
		
		// 调用云函数进行OCR识别
		const result = await uniCloud.callFunction({
			name: 'ocrRecognize',
			data: {
				imageUrl: uploadResult.fileID
			}
		})
		
		console.log('OCR识别结果:', result)
		if (result.result && result.result.success) {
			// 显示识别结果
			uni.showModal({
				title: 'OCR识别结果',
				content: JSON.parse(result.result.data.Data).content,
				confirmText: '复制',
				success: (res) => {
					if (res.confirm) {
						uni.setClipboardData({
							data: JSON.parse(result.result.data.Data).content,
							success: () => {
								uni.showToast({
									title: '已复制到剪贴板',
									icon: 'success'
								})
							}
						})
					}
				}
			})
		} else {
			throw new Error(result.result?.message || '识别失败，请重试')
		}
		
	} catch(e) {
		console.error('OCR Error:', e)
		uni.showToast({
			title: e.message || '识别失败，请重试',
			icon: 'none',
			duration: 2000
		})
	} finally {
		uni.hideLoading()
	}
}
</script>

<style lang="scss" scoped>
.ocr {
	position: fixed;
	bottom: 50rpx;
	left: 0;
	right: 0;
	height: 120rpx;
	display: flex;
	justify-content: center;
	align-items: center;
	z-index: 10000;
}

.add-btn {
	width: 200rpx;
	height: 200rpx;
	background: linear-gradient(135deg, #0077ff, #ff0000, #00ff00);
	background-size: 200% 200%;
	animation: gradientAnimation 3s ease infinite;
	
	@keyframes gradientAnimation {
		0% {
			background-position: 0% 50%;
		}
		50% {
			background-position: 100% 50%; 
		}
		100% {
			background-position: 0% 50%;
		}
	}
	border-radius: 50%;
	display: flex;
	justify-content: center;
	align-items: center;
	box-shadow: 0 6rpx 16rpx rgba(91, 142, 244, 0.4);
	transition: all 0.3s ease;
	
	&:active {
		transform: scale(0.95);
	}
}
</style>