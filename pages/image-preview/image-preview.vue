<template>
    <view class="preview-container" @click="closePreview">
        <swiper
            class="preview-swiper"
            :current="currentIndex"
            @change="onSwiperChange"
            @click.stop
        >
            <swiper-item
                v-for="(url, index) in imageUrls"
                :key="index"
                class="preview-item"
            >
                <image
                    :src="url"
                    mode="aspectFit"
                    class="preview-image"
                    @click.stop
                />
            </swiper-item>
        </swiper>
        <view class="preview-counter" @click.stop>{{ currentIndex + 1 }}/{{ imageUrls.length }}</view>
        <view class="close-btn" @click.stop="closePreview">×</view>
    </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const imageUrls = ref([])
const currentIndex = ref(0)

onMounted(() => {
    // 获取页面参数
    const pages = getCurrentPages()
    const page = pages[pages.length - 1]
    const options = page.$page.options
    
    try {
        const urls = JSON.parse(decodeURIComponent(options.urls))
        const current = parseInt(options.current || 0)
        
        imageUrls.value = urls
        currentIndex.value = current
    } catch (error) {
        console.error('解析参数失败:', error)
        uni.showToast({
            title: '加载图片失败',
            icon: 'none'
        })
        setTimeout(() => {
            uni.navigateBack()
        }, 1500)
    }
})

const onSwiperChange = (e) => {
    currentIndex.value = e.detail.current
}

const closePreview = () => {
    uni.navigateBack()
}
</script>

<style>
page {
    background-color: #000000;
}

.preview-container {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: #000000;
    z-index: 999999999;
}

.preview-swiper {
    width: 100%;
    height: 100%;
    z-index: 999999999;
}

.preview-item {
    display: flex;
    align-items: center;
    justify-content: center;
}

.preview-image {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.preview-counter {
    position: fixed;
    bottom: 40rpx;
    left: 0;
    width: 100%;
    text-align: center;
    color: #ffffff;
    font-size: 28rpx;
    z-index: 999999999;
}

.close-btn {
    position: fixed;
    top: 40rpx;
    right: 40rpx;
    width: 80rpx;
    height: 80rpx;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    font-size: 60rpx;
    z-index: 999999999;
}

.close-btn:active {
    opacity: 0.8;
}

/* 添加全局样式，确保预览窗口在最顶层 */
:deep(.uni-popup),
:deep(.uni-mask),
:deep(.uni-preview-mask),
:deep(.uni-preview-image) {
    z-index: 999999999 !important;
}
</style> 