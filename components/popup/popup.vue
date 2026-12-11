<template>
	<view class="popup" v-if="showOrNot === 'show'" @click.stop="handleMaskClick">
		<view class="popup-mask"></view>
		<view class="popup-content" :class="position" @click.stop>
			<slot></slot>
		</view>
	</view>
</template>

<script setup>
const props = defineProps({
	showOrNot: {
		type: String,
		required: true
	},
	position: {
		type: String,
		default: 'center' // 可选值：center, bottom
	},
	maskClosable: {
		type: Boolean,
		default: true
	}
})

const emit = defineEmits(['update:showOrNot'])

const handleMaskClick = () => {
	if (props.maskClosable) {
		emit('update:showOrNot', 'hidden')
	}
}
</script>

<style lang="scss" scoped>
.popup {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 999;
	
	.popup-mask {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
	}
	
	.popup-content {
		position: absolute;
		background: #fff;
		border-radius: 24rpx;
		padding: 30rpx;
		box-sizing: border-box;
		max-height: 90vh;
		overflow-y: auto;
		
		&.center {
			top: 50%;
			left: 50%;
			transform: translate(-50%, -50%);
			width: 90%;
		}
		
		&.bottom {
			bottom: 0;
			left: 0;
			right: 0;
			border-radius: 24rpx 24rpx 0 0;
			transform: translateY(0);
			animation: slideUp 0.3s ease-out;
		}
	}
}

@keyframes slideUp {
	from {
		transform: translateY(100%);
	}
	to {
		transform: translateY(0);
	}
}
</style>