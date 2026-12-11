<template>
	<background></background>
	<statusBar>
		<view class="welcome-icon">
			<image mode="aspectFit" class="icon144" src="/static/logo.png"></image>
		</view>
		<view class="title">多维账本欢迎你</view>
		
		<!-- 添加撒花效果 -->
		<view class="confetti-container">
			<view v-for="n in 50" :key="n" class="confetti" :style="{
				'--delay': `${Math.random() * 5}s`,
				'--x': `${Math.random() * 100}%`,
				'--color': `hsl(${Math.random() * 360}deg, 100%, 70%)`
			}"></view>
		</view>
	</statusBar>
</template>

<script setup>
	import {onShow} from "@dcloudio/uni-app"
	onShow(()=>{
		setTimeout(()=>{
			uni.reLaunch({
				url:'/pages/index/index'
			})
		},3000)
	})
</script>

<style lang="scss" scoped>
	.welcome-icon{
		margin-top:30%;
		text-align: center;
	}
	
	// 撒花动画样式
	.confetti-container {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 100;
		overflow: hidden;
	}
	
	.confetti {
		position: absolute;
		top: -10rpx;
		left: var(--x);
		width: 10rpx;
		height: 20rpx;
		background-color: var(--color);
		opacity: 0.8;
		border-radius: 40%;
		animation: fall 3s var(--delay) infinite linear;
		
		&:nth-child(even) {
			width: 16rpx;
			height: 16rpx;
			border-radius: 50%;
		}
	}
	
	@keyframes fall {
		0% {
			transform: translateY(-10%) rotate(0deg);
			opacity: 1;
		}
		
		50% {
			transform: translateY(50vh) rotate(180deg);
			opacity: 0.8;
		}
		
		100% {
			transform: translateY(100vh) rotate(360deg);
			opacity: 0;
		}
	}
</style>
