<template>
	<popup v-model:showOrNot="show">
		<view class="search-picker">
			<view class="search-picker-header">
				<text class="header-title">{{title}}</text>
			</view>
			
			<view class="search-box">
				<input type="text" v-model="searchText" 
					:placeholder="'搜索' + title" 
					class="search-input" />
			</view>
			
			<scroll-view scroll-y class="options-list">
				<view v-if="filteredOptions.length === 0" class="no-result">
					<text>未找到相关{{title}}，</text>
					<text class="add-custom" @click="showCustomInput">点击添加</text>
				</view>
				<view v-else>
					<view v-for="(option, index) in filteredOptions" 
						:key="index"
						class="option-item"
						:class="{ active: option === selectedValue }"
						@click="selectOption(option)">
						<text>{{option}}</text>
					</view>
				</view>
			</scroll-view>
			
			<view v-if="showCustom" class="custom-input">
				<input type="text" v-model="customValue" 
					:placeholder="'请输入' + title" 
					class="input" />
				<text class="confirm-btn" @click="confirmCustom">确定</text>
			</view>
			
			<view class="search-picker-footer">
				<text class="cancel-btn" @click="cancel">取消</text>
				<text class="confirm-btn" @click="confirm">确认</text>
			</view>
		</view>
	</popup>
</template>

<script setup>
	import { ref, computed } from 'vue'
	import popup from '@/components/popup/popup.vue'
	
	const props = defineProps({
		show: {
			type: String,
			default: 'hidden'
		},
		title: {
			type: String,
			required: true
		},
		options: {
			type: Array,
			required: true
		},
		value: {
			type: String,
			default: ''
		}
	})
	
	const emit = defineEmits(['update:show', 'confirm'])
	
	const searchText = ref('')
	const selectedValue = ref(props.value)
	const showCustom = ref(false)
	const customValue = ref('')
	
	const filteredOptions = computed(() => {
		if (!searchText.value) return props.options
		return props.options.filter(option => 
			option.toLowerCase().includes(searchText.value.toLowerCase())
		)
	})
	
	const selectOption = (option) => {
		selectedValue.value = option
		if (option === '其他') {
			showCustom.value = true
		} else {
			showCustom.value = false
		}
	}
	
	const showCustomInput = () => {
		selectedValue.value = '其他'
		showCustom.value = true
	}
	
	const confirmCustom = () => {
		if (customValue.value) {
			selectedValue.value = customValue.value
			showCustom.value = false
		}
	}
	
	const cancel = () => {
		emit('update:show', 'hidden')
	}
	
	const confirm = () => {
		emit('confirm', selectedValue.value)
		emit('update:show', 'hidden')
	}
</script>

<style lang="scss" scoped>
	.search-picker {
		background-color: #fff;
		border-radius: 24rpx 24rpx 0 0;
		overflow: hidden;
		
		.search-picker-header {
			height: 88rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			border-bottom: 2rpx solid #eee;
			
			.header-title {
				font-size: 32rpx;
				color: #333;
				font-weight: 500;
			}
		}
		
		.search-box {
			padding: 20rpx;
			border-bottom: 2rpx solid #eee;
			
			.search-input {
				height: 72rpx;
				background: #F5F5F5;
				border-radius: 36rpx;
				padding: 0 30rpx;
				font-size: 28rpx;
			}
		}
		
		.options-list {
			height: 600rpx;
			padding: 0 30rpx;
			
			.no-result {
				padding: 30rpx 0;
				text-align: center;
				font-size: 28rpx;
				color: #666;
				
				.add-custom {
					color: #FF6B6B;
				}
			}
			
			.option-item {
				height: 88rpx;
				display: flex;
				align-items: center;
				font-size: 28rpx;
				color: #333;
				border-bottom: 2rpx solid #eee;
				
				&.active {
					color: #FF6B6B;
				}
				
				&:active {
					background-color: #f5f5f5;
				}
			}
		}
		
		.custom-input {
			padding: 20rpx;
			border-top: 2rpx solid #eee;
			display: flex;
			align-items: center;
			
			.input {
				flex: 1;
				height: 72rpx;
				background: #F5F5F5;
				border-radius: 36rpx;
				padding: 0 30rpx;
				font-size: 28rpx;
				margin-right: 20rpx;
			}
			
			.confirm-btn {
				width: 120rpx;
				height: 72rpx;
				background: #FF6B6B;
				border-radius: 36rpx;
				color: #fff;
				font-size: 28rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				
				&:active {
					opacity: 0.8;
				}
			}
		}
		
		.search-picker-footer {
			height: 88rpx;
			display: flex;
			align-items: center;
			border-top: 2rpx solid #eee;
			
			.cancel-btn, .confirm-btn {
				flex: 1;
				height: 100%;
				display: flex;
				align-items: center;
				justify-content: center;
				font-size: 32rpx;
				
				&:active {
					background-color: #f5f5f5;
				}
			}
			
			.cancel-btn {
				color: #666;
			}
			
			.confirm-btn {
				color: #FF6B6B;
				font-weight: 500;
			}
		}
	}
</style> 