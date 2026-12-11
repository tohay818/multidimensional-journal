<template>
	<view class="ellipse1"></view>
	<view class="ellipse2"></view>
	<view class="ellipse3"></view>
	<view class="ellipse4"></view>
	<view class="ellipse5"></view>
	<view class="ellipse6"></view>
</template>

<script setup>
	
</script>

<style lang="scss" scoped>
	@keyframes bounce {
		0%, 100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-30rpx);
		}
	}
	
	@keyframes bounce-reverse {
		0%, 100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(30rpx);
		}
	}
	
	.ellipse1{
		position: fixed;
		top:700rpx;
		right: -200rpx;
		width:600rpx;
		height:600rpx;
		border-radius:600rpx;
		background: rgba(153, 183, 245, 0.67);
		filter: blur(4px);
		z-index:0;
		animation: bounce 4s ease-in-out infinite;
	}
	.ellipse2{
		position: fixed;
		top:40rpx;
		left:-200rpx;
		width:700rpx;
		height:700rpx;
		border-radius:700rpx;
		background: rgba(153, 183, 245, 0.69);
		opacity: 0.42;
		filter: blur(4px);
		z-index:0;
		animation: bounce-reverse 4.5s ease-in-out infinite;
	}
	.ellipse3{
		position: fixed;
		left:100rpx;
		bottom:25rpx;
		width:250rpx;
		height:250rpx;
		border-radius:250rpx;
		background: rgba(153, 183, 245, 0.38);
		filter: blur(4px);
		z-index:0;
		animation: bounce 3.8s ease-in-out infinite;
	}
	.ellipse4{
		position: fixed;
		width:400rpx;
		height:400rpx;
		left:-100rpx;
		bottom:400rpx;
		border-radius:400rpx;
		background: #FACC5B;
		opacity: 0.38;
		filter: blur(4px);
		z-index:0;
		animation: bounce-reverse 5s ease-in-out infinite;
	}
	.ellipse5{
		position: fixed;
		width:160rpx;
		height:160rpx;
		right: 10rpx;
		top: 180rpx;
		border-radius:160rpx;
		background: #FACC5B;
		opacity: 0.4;
		filter: blur(4px);
		z-index:0;
		animation: bounce 4.2s ease-in-out infinite;
	}
	.ellipse6{
		position: fixed;
		right:-120rpx;
		top:-120rpx;
		width:300rpx;
		height:300rpx;
		border-radius:300rpx;
		background: rgba(153, 183, 245, 0.90);
		opacity: 0.4;
		filter: blur(4px);
		z-index:0;
		animation: bounce-reverse 3.5s ease-in-out infinite;
	}
</style>