<template>
	<view class="layout">
		<view class="statusBar"></view>
		<slot></slot>
	</view>
</template>

<script setup>
	
</script>

<style lang="scss" scoped>
	.layout{
		position: absolute;
		box-sizing: border-box;
		height:100%;
		width:100%;
		.statusBar{
			width:100%;
			height:33px;
		}
	}
</style>