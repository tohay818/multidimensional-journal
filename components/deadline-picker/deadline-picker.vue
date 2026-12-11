<template>
	<view class="input-group">
		<text class="input-label">{{ label }}</text>
		<view class="time-picker-container">
			<picker mode="multiSelector" :value="timeArray" :range="timeRangeArray" @change="onTimeChange"
				@columnchange="onTimeColumnChange" class="time-picker">
				<view class="picker-text">{{ formatDateTime(selectedTime) }}</view>
			</picker>
		</view>
	</view>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
	label: {
		type: String,
		default: '截止时间'
	},
	modelValue: {
		type: String,
		required: true
	},
	submitBtnClass: {
		type: String,
		default: ''
	},
	currentTime: {
		type: String,
		default: () => {
			const date = new Date()
			const year = date.getFullYear()
			const month = String(date.getMonth() + 1).padStart(2, '0')
			const day = String(date.getDate()).padStart(2, '0')
			const hours = String(date.getHours()).padStart(2, '0')
			const minutes = String(date.getMinutes()).padStart(2, '0')
			return `${year}-${month}-${day} ${hours}:${minutes}`
		}
	}
})

const emit = defineEmits(['update:modelValue'])

// 时间选择器相关
const selectedTime = ref(props.modelValue)
const timeArray = ref([])
const timeRangeArray = ref([])

// 生成时间数组
const generateTimeArray = () => {
	const years = []
	const months = []
	const days = []
	const hours = []
	const minutes = []

	const now = new Date()
	const currentYear = now.getFullYear()

	// 生成年份（当前年份和后两年）
	for (let i = 0; i < 3; i++) {
		years.push(currentYear + i)
	}

	// 生成月份
	for (let i = 1; i <= 12; i++) {
		months.push(String(i).padStart(2, '0'))
	}

	// 生成天数（默认31天）
	for (let i = 1; i <= 31; i++) {
		days.push(String(i).padStart(2, '0'))
	}

	// 生成小时
	for (let i = 0; i < 24; i++) {
		hours.push(String(i).padStart(2, '0'))
	}

	// 生成分钟
	for (let i = 0; i < 60; i++) {
		minutes.push(String(i).padStart(2, '0'))
	}

	return [years, months, days, hours, minutes]
}

// 格式化时间
const formatDateTime = (dateTimeStr) => {
	if (!dateTimeStr) return '请选择时间'
	const date = new Date(dateTimeStr)
	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	const hours = String(date.getHours()).padStart(2, '0')
	const minutes = String(date.getMinutes()).padStart(2, '0')
	return `${year}-${month}-${day} ${hours}:${minutes}`
}

// 修改时间选择器事件处理
const onTimeChange = (e) => {
	const val = e.detail.value
	const [year, month, day, hour, minute] = [
		timeRangeArray.value[0][val[0]],
		timeRangeArray.value[1][val[1]],
		timeRangeArray.value[2][val[2]],
		timeRangeArray.value[3][val[3]],
		timeRangeArray.value[4][val[4]]
	]
	const newTime = `${year}-${month}-${day} ${hour}:${minute}`
	selectedTime.value = newTime
	emit('update:modelValue', newTime)
	timeArray.value = val
}

const onTimeColumnChange = (e) => {
	const column = e.detail.column
	const value = e.detail.value

	// 根据年月更新天数
	if (column === 0 || column === 1) {
		const year = timeRangeArray.value[0][timeArray.value[0]]
		const month = parseInt(timeRangeArray.value[1][value])
		const daysInMonth = new Date(year, month, 0).getDate()

		const newDays = []
		for (let i = 1; i <= daysInMonth; i++) {
			newDays.push(String(i).padStart(2, '0'))
		}

		timeRangeArray.value[2] = newDays
	}
}

// 添加获取当前时间数组索引的函数
const getCurrentTimeIndices = () => {
	const now = new Date(props.currentTime)
	const currentYear = now.getFullYear()
	const currentMonth = now.getMonth() + 1
	const currentDay = now.getDate()
	const currentHour = now.getHours()
	const currentMinute = now.getMinutes()
	
	// 计算年份索引（相对于当前年份）
	const yearIndex = 0  // 默认选择当前年份
	
	// 计算月份索引（月份从1开始）
	const monthIndex = currentMonth - 1
	
	// 计算日期索引（日期从1开始）
	const dayIndex = currentDay - 1
	
	// 小时和分钟索引就是它们的值
	const hourIndex = currentHour
	const minuteIndex = currentMinute
	
	return [yearIndex, monthIndex, dayIndex, hourIndex, minuteIndex]
}

// 初始化
timeRangeArray.value = generateTimeArray()
timeArray.value = getCurrentTimeIndices()
</script>

<style lang="scss">
.input-group {
	margin-bottom: 20rpx;
	width: 100%;
	box-sizing: border-box;
	position: relative;
	display: flex;
	align-items: center;
	gap: 20rpx;
	
	.input-label {
		font-size: 28rpx;
		font-weight: bold;
		color: #333;
		white-space: nowrap;
		min-width: 140rpx;
	}
	
	.time-picker-container {
		flex: 1;
		
		.time-picker {
			width: 100%;
			height: 80rpx;
			background: #F8F8F8;
			border-radius: 12rpx;
			padding: 0 20rpx;
			box-sizing: border-box;
			
			.picker-text {
				line-height: 80rpx;
				font-size: 28rpx;
				color: #333;
			}
		}
	}
}
</style> 