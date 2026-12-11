<template>
	<view class="date-picker-btn" @click="showDatePicker = true">
		<text class="date-text">{{ formatSelectedDate }}</text>
		<text class="date-icon">▼</text>
	</view>

	<!-- 日期选择弹窗 -->
	<popup :showOrNot="showDatePicker ? 'show' : 'hidden'" @update:showOrNot="val => showDatePicker = val === 'show'">
		<view class="calendar-popup">
			<view class="calendar-header">
				<text class="calendar-title">选择日期</text>
				<text class="close-btn" @click="showDatePicker = false">×</text>
			</view>
			<view class="calendar-content">
				<view class="month-selector">
					<text class="arrow" @click="changeMonth(-1)">◀</text>
					<text class="current-month">{{ currentYear }}年{{ currentMonth + 1 }}月</text>
					<text class="arrow" @click="changeMonth(1)">▶</text>
				</view>
				<view class="weekdays">
					<text v-for="day in ['日', '一', '二', '三', '四', '五', '六']" :key="day" class="weekday">{{ day }}</text>
				</view>
				<view class="days">
					<view 
						v-for="(day, index) in calendarDays" 
						:key="index"
						class="day-cell"
						:class="{
							'other-month': day.otherMonth,
							'today': day.isToday,
							'selected': day.isSelected
						}"
						@click="selectDate(day)"
					>
						<text class="day-number">{{ day.date }}</text>
						<view v-if="day.hasData" class="data-indicator"></view>
					</view>
				</view>
			</view>
		</view>
	</popup>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
	modelValue: {
		type: Date,
		default: () => new Date()
	},
	// 可选参数：是否显示数据指示点
	showDataIndicator: {
		type: Boolean,
		default: false
	},
	// 可选参数：有数据的日期数组
	datesWithData: {
		type: Array,
		default: () => []
	}
})

const emit = defineEmits(['update:modelValue'])

const showDatePicker = ref(false)
const currentYear = ref(props.modelValue.getFullYear())
const currentMonth = ref(props.modelValue.getMonth())

// 格式化选中日期的显示
const formatSelectedDate = computed(() => {
	const date = props.modelValue
	const today = new Date()
	
	// 设置时间为0点以便比较日期
	const compareDate = new Date(date)
	compareDate.setHours(0, 0, 0, 0)
	const compareToday = new Date(today)
	compareToday.setHours(0, 0, 0, 0)
	
	// 计算日期差
	const diffDays = Math.floor((compareDate - compareToday) / (1000 * 60 * 60 * 24))
	
	// 相对日期显示
	switch (diffDays) {
		case -3: return '大前天'
		case -2: return '前天'
		case -1: return '昨天'
		case 0: return '今天'
		case 1: return '明天'
		case 2: return '后天'
		case 3: return '大后天'
	}
	
	// 如果是同一个月
	if (date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth()) {
		return `${date.getDate()}日`
	}
	
	// 不同月份
	return `${date.getMonth() + 1}月${date.getDate()}日`
})

// 生成日历数据
const calendarDays = computed(() => {
	const days = []
	const firstDay = new Date(currentYear.value, currentMonth.value, 1)
	const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0)
	
	// 上个月的天数
	const prevMonthDays = new Date(currentYear.value, currentMonth.value, 0).getDate()
	
	// 填充上个月的日期
	for (let i = firstDay.getDay(); i > 0; i--) {
		const date = prevMonthDays - i + 1
		days.push({
			date,
			otherMonth: true,
			isToday: false,
			isSelected: false,
			hasData: hasDataForDate(new Date(currentYear.value, currentMonth.value - 1, date))
		})
	}
	
	// 填充当前月的日期
	const today = new Date()
	for (let date = 1; date <= lastDay.getDate(); date++) {
		const currentDate = new Date(currentYear.value, currentMonth.value, date)
		days.push({
			date,
			otherMonth: false,
			isToday: currentDate.toDateString() === today.toDateString(),
			isSelected: currentDate.toDateString() === props.modelValue.toDateString(),
			hasData: hasDataForDate(currentDate)
		})
	}
	
	// 填充下个月的日期
	const remainingDays = 42 - days.length // 保持6行7列的格式
	for (let date = 1; date <= remainingDays; date++) {
		days.push({
			date,
			otherMonth: true,
			isToday: false,
			isSelected: false,
			hasData: hasDataForDate(new Date(currentYear.value, currentMonth.value + 1, date))
		})
	}
	
	return days
})

// 检查日期是否有数据
const hasDataForDate = (date) => {
	if (!props.showDataIndicator || !props.datesWithData.length) return false
	return props.datesWithData.some(d => new Date(d).toDateString() === date.toDateString())
}

// 改变月份
const changeMonth = (delta) => {
	const newMonth = currentMonth.value + delta
	if (newMonth < 0) {
		currentMonth.value = 11
		currentYear.value--
	} else if (newMonth > 11) {
		currentMonth.value = 0
		currentYear.value++
	} else {
		currentMonth.value = newMonth
	}
}

// 选择日期
const selectDate = (day) => {
	if (day.otherMonth) {
		if (day.date > 15) {
			changeMonth(-1)
		} else {
			changeMonth(1)
		}
	}
	const selectedDate = new Date(currentYear.value, currentMonth.value, day.date)
	emit('update:modelValue', selectedDate)
	showDatePicker.value = false
}

// 监听外部日期变化
watch(() => props.modelValue, (newDate) => {
	currentYear.value = newDate.getFullYear()
	currentMonth.value = newDate.getMonth()
}, { deep: true })
</script>

<style lang="scss" scoped>
.date-picker-btn {
	display: flex;
	align-items: center;
	background: rgba(255, 255, 255, 0.3);
	border-radius: 32rpx;
	padding: 0 20rpx;
	height: 64rpx;
	
	.date-text {
		font-size: 28rpx;
		margin-right: 10rpx;
	}
	
	.date-icon {
		font-size: 24rpx;
		color: #666;
	}
}

.calendar-popup {
	background-color: #fff;
	border-radius: 24rpx 24rpx 0 0;
	padding: 32rpx;
	width: 100%;
	box-sizing: border-box;
	max-height: 90vh;
	overflow-y: auto;
	
	.calendar-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 32rpx;
		
		.calendar-title {
			font-size: 32rpx;
			font-weight: bold;
			color: #333;
		}
		
		.close-btn {
			font-size: 40rpx;
			color: #999;
			padding: 0 20rpx;
		}
	}
	
	.calendar-content {
		.month-selector {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: 32rpx;
			padding: 0 40rpx;
			
			.current-month {
				font-size: 32rpx;
				font-weight: bold;
				color: #333;
			}
			
			.arrow {
				font-size: 32rpx;
				color: #666;
				padding: 10rpx 20rpx;
				transition: opacity 0.2s;
				
				&:active {
					opacity: 0.7;
				}
			}
		}
		
		.weekdays {
			display: flex;
			justify-content: space-around;
			margin-bottom: 20rpx;
			border-bottom: 1px solid #f5f5f5;
			padding-bottom: 10rpx;
			
			.weekday {
				width: 14.28%;
				text-align: center;
				font-size: 28rpx;
				color: #999;
			}
		}
		
		.days {
			display: flex;
			flex-wrap: wrap;
			padding: 10rpx 0;
			
			.day-cell {
				width: 14.28%;
				height: 80rpx;
				display: flex;
				flex-direction: column;
				justify-content: center;
				align-items: center;
				position: relative;
				
				.day-number {
					width: 60rpx;
					height: 60rpx;
					display: flex;
					justify-content: center;
					align-items: center;
					font-size: 28rpx;
					color: #333;
					border-radius: 50%;
					transition: transform 0.2s;
				}
				
				.data-indicator {
					width: 8rpx;
					height: 8rpx;
					border-radius: 50%;
					background-color: #409EFF;
					position: absolute;
					bottom: 6rpx;
				}
				
				&.other-month {
					.day-number {
						color: #ccc;
					}
				}
				
				&.today {
					.day-number {
						background-color: #FFB6C1;
						color: #fff;
					}
				}
				
				&.selected {
					.day-number {
						background-color: #409EFF;
						color: #fff;
					}
				}
				
				&:active {
					.day-number {
						transform: scale(0.9);
					}
				}
			}
		}
	}
}
</style> 