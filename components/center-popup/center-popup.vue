<template>
	<view class="center-popup" :class="{ 'center-popup--show': show }">
		<view class="center-popup__mask" @click="handleMaskClick"></view>
		<view class="center-popup__container">
			<slot></slot>
		</view>
	</view>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
	show: {
		type: Boolean,
		default: false
	},
	maskClosable: {
		type: Boolean,
		default: true
	}
});

const emit = defineEmits(['update:show']);

const handleMaskClick = () => {
	if (props.maskClosable) {
		emit('update:show', false);
	}
};
</script>

<style lang="scss" scoped>
.center-popup {
	position: fixed;
	top: 0;
	right: 0;
	bottom: 0;
	left: 0;
	z-index: 999;
	visibility: hidden;
	
	&--show {
		visibility: visible;
		
		.center-popup__mask {
			opacity: 1;
		}
		
		.center-popup__container {
			transform: translate(-50%, -50%) scale(1);
			opacity: 1;
		}
	}
	
	&__mask {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		background-color: rgba(0, 0, 0, 0.4);
		opacity: 0;
		transition: opacity 0.3s;
	}
	
	&__container {
		position: fixed;
		top: 50%;
		left: 50%;
		width: 85%;
		max-height: 80vh;
		background-color: #fff;
		border-radius: 24rpx;
		transform: translate(-50%, -50%) scale(0.9);
		opacity: 0;
		transition: transform 0.3s, opacity 0.3s;
		overflow-y: auto;
	}
}
</style> 