<template>
	<background></background>
	<statusBar>
		<view class="layout">
			<view @click="onSearch">
				<view class="input-wrapper">
					<input class="input" type="text" placeholder="探索多维账本的无限可能" />
					<uni-icons type="search" size="30"></uni-icons>
				</view>
			</view>
			<view class="meme" @click="meme">
				<text class="title">大学生热梗排名</text>
				<view class="meme-item" v-for="(item,index) in memes">
					<text class="meme-item-text">{{item}}</text>
				</view>
			</view>
			<view class="partner" @click="partner">
				<text class="title">智能搭子匹配</text>
			</view>
			<view class="neighborhood">
				<view class="title" @click="goToNeighborhood(0)">社区分享</view>
				<view v-for="(item,index) in classes" 
					:key="index"
					class="neighborhood-item"
					@click="goToNeighborhood(index + 1)">
					<view class="neighborhood-item-text">{{item}}</view>
					<image class="neighborhood-item-image" :src="images[index]"></image>
				</view>
			</view>
		</view>
	</statusBar>
</template>

<script setup>
	import { getUserId, getToken } from '../../utils/auth.js'

	const memes = ['最新热梗全在这里','你也可以来发布哦']
	const classes = [ '校园趣事','话题讨论','兴趣专区']
	const images = ['/static/share/campus.png','/static/share/topic-discussion.png','/static/share/interest.png']
	function onSearch(){
		uni.navigateTo({
			url:'/pages/share/search/search'
		})
	}
	function meme(){
		const userId = getUserId();
		if (!userId) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			});
			return;
		}
		uni.navigateTo({
			url:'/pages/share/share-memes'
		})
	}
	function partner(){
		// 检查登录状态
		if (!getToken()) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			});
			return;
		}
		
		uni.navigateTo({
			url: '/pages/share/partner'
		});
	}
	function goToNeighborhood(index) {
		if (!getToken()) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			});
			return;
		}
		
		uni.navigateTo({
			url: `/pages/share/share-neighborhood?index=${index}`
		});
	}
</script>

<style lang="scss" scoped>
	.layout{
		display: flex;
		height:100%;
		opacity: 1;
		flex-direction: column;
	}
	.title{
		font-family: 'PingFang SC';
		font-weight: bold;
		color:white;
		font-size: 40rpx;
	}
	.meme{
		margin:15px;
		display:flex;
		flex-direction: column;
		background-color: #99B7F5;
		padding:30rpx;
		border-radius: 50rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		.meme-item{
			.meme-item-text{
				display: block;
				color:#ffffff;
				font-family: 'PingFang SC';
				font-size: 35rpx;
				text-align: center;
			}
			width:100%;
			margin-top: 15rpx;
		}
	}
	.partner{
		margin:15px;
		text-align: center;
		line-height: 100%;
		padding:30rpx;
		margin-top: 30rpx;
		height:auto;
		background-color: #EC96B7;
		border-radius: 50rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
	}
	.neighborhood{
		flex-direction: column;
		margin:15px;
		margin-bottom:30rpx;
		padding:30rpx;
		background-color: #1de8fa;
		padding:20rpx;
		border-radius: 50rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		display:flex;
		.neighborhood-item{
			overflow: hidden;
			flex-direction: row;
			background-color: #87ff6c;
			margin:15px 0;
			border-radius: 30rpx;
			box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
			.neighborhood-item-text{
				background-color: #ffff00;
				font-family: 'PingFang SC';
				font-size: 40rpx;
				text-align: center;
				display:inline;
				padding:15px;
			}
			.neighborhood-item-image{
				display:inline;
			}
		}
	}
	.input-wrapper{
		display: flex;
		align-items: center;
		padding: 10rpx 20rpx;
		background-color: #efeff4;
		border-radius: 40rpx;
		margin: 20rpx;
		.input{
			font-family: 'PingFang SC';
			font-size: 40rpx;
			flex: 1;
			background-color: #efeff4;
		}
	}
</style>
