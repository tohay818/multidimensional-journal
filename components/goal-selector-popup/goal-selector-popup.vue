<template>
	<popup 
		:showOrNot="show ? 'show' : 'hidden'" 
		@update:showOrNot="val => handleClose(val === 'show')"
	>
		<view class="goal-selector-popup">
			<view class="popup-header">
				<text class="popup-title">选择目标</text>
				<text class="close-btn" @click="handleClose(false)">×</text>
			</view>
			
			<view class="popup-content">
				<!-- 目标列表 -->
				<scroll-view class="goals-list" scroll-y>
					<view v-if="isLoading" class="loading-tip">
						加载中...
					</view>
					<view v-else-if="error" class="error-tip">
						{{error}}
					</view>
					<template v-else>
						<view 
							class="goal-item" 
							v-for="goal in goals" 
							:key="goal._id"
							:class="{ selected: selectedGoalIds.includes(goal._id) }"
							@click="selectGoal(goal)"
						>
							<view class="goal-content">
								<view class="goal-title">{{ goal.title }}</view>
								<view class="goal-info">
									<text class="goal-date">{{ formatGoalDate(goal.target_date) }}</text>
									<text class="goal-status" :class="{ completed: goal.status === 1 }">
										{{ goal.status === 1 ? '已完成' : '进行中' }}
									</text>
								</view>
							</view>
							<text class="select-icon" v-if="selectedGoalIds.includes(goal._id)">✓</text>
						</view>
						<view v-if="goals.length === 0" class="empty-tip">
							暂无目标
						</view>
					</template>
				</scroll-view>
				
				<!-- 底部按钮 -->
				<view class="popup-footer">
					<button class="footer-btn new-goal-btn" @click="handleNewGoal">新建目标</button>
					<button class="footer-btn confirm-btn" @click="handleConfirm" :disabled="selectedGoalIds.length === 0">确认</button>
				</view>
			</view>
		</view>
	</popup>
	
	<!-- 添加目标弹窗 -->
	<popup :showOrNot="showAddGoal ? 'show' : 'hidden'" @update:showOrNot="val => showAddGoal = val === 'show'">
		<view class="add-goal-popup">
			<view class="popup-header">
				<text class="popup-title">添加目标</text>
				<text class="close-btn" @click="showAddGoal = false">×</text>
			</view>
			<view class="popup-content">
				<view class="input-group">
					<text class="label">目标内容</text>
					<input 
						class="input" 
						v-model="newGoal.title" 
						placeholder="请输入目标内容"
						maxlength="100"
					/>
				</view>
				<view class="input-group">
					<text class="label">目标描述</text>
					<textarea 
						class="textarea" 
						v-model="newGoal.description" 
						placeholder="请输入目标描述（选填）"
						maxlength="500"
					/>
				</view>
				<view class="input-group">
					<text class="label">目标日期</text>
					<picker 
						mode="date" 
						:value="formatPickerDate(newGoal.target_date)" 
						start="2024-01-01"
						end="2030-12-31"
						@change="onTargetDateChange"
					>
						<view class="picker">
							{{ formatGoalDate(newGoal.target_date) || '请选择日期' }}
						</view>
					</picker>
				</view>
				<button class="submit-btn" @click="submitGoal">确认添加</button>
			</view>
		</view>
	</popup>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import popup from '@/components/popup/popup.vue'
import { getUserId } from '@/utils/auth.js'

const props = defineProps({
	show: {
		type: Boolean,
		required: true
	},
	currentGoalIds: {
		type: Array,
		default: () => []
	}
})

const emit = defineEmits(['update:show', 'select', 'new'])

const goals = ref([])
const isLoading = ref(false)
const error = ref(null)
const selectedGoalIds = ref([])

// 添加目标相关的变量
const showAddGoal = ref(false)
const newGoal = ref({
	title: '',
	description: '',
	target_date: ''
})

// 监听show属性变化
watch(() => props.show, (newVal) => {
	if (newVal) {
		loadGoals()
	}
})

// 初始化选中的目标
onMounted(() => {
	selectedGoalIds.value = [...props.currentGoalIds]
})

// 加载目标列表
const loadGoals = async () => {
	isLoading.value = true
	error.value = null
	try {
		const db = uniCloud.database()
		const { result } = await db.collection('future_goals')
			.where({
				user_id: getUserId(),
				status: 0 // 只显示进行中的目标
			})
			.orderBy('target_date', 'asc') // 按目标日期升序排序
			.get()
		goals.value = result.data || []
		
		// 如果没有目标，显示提示
		if (goals.value.length === 0) {
			error.value = '暂无未完成的目标'
		}
	} catch (e) {
		console.error('加载目标失败:', e)
		error.value = '加载失败，请重试'
	} finally {
		isLoading.value = false
	}
}

// 选择目标
const selectGoal = (goal) => {
	const index = selectedGoalIds.value.indexOf(goal._id)
	if (index === -1) {
		selectedGoalIds.value.push(goal._id)
	} else {
		selectedGoalIds.value.splice(index, 1)
	}
}

// 格式化目标日期
const formatGoalDate = (timestamp) => {
	if (!timestamp) return ''
	const date = new Date(timestamp)
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// 关闭弹窗
const handleClose = (show) => {
	emit('update:show', show)
	if (!show) {
		selectedGoalIds.value = []
	}
}

// 确认选择
const handleConfirm = () => {
	if (selectedGoalIds.value.length > 0) {
		const selectedGoals = goals.value.filter(g => selectedGoalIds.value.includes(g._id))
		emit('select', selectedGoals)
		handleClose(false)
	}
}

// 格式化picker日期
const formatPickerDate = (timestamp) => {
	if (!timestamp) return ''
	const date = new Date(timestamp)
	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	return `${year}-${month}-${day}`
}

// 处理目标日期选择
const onTargetDateChange = (e) => {
	const dateStr = e.detail.value
	const [year, month, day] = dateStr.split('-')
	const date = new Date(year, month - 1, day)
	newGoal.value.target_date = date.getTime()
}

// 提交新目标
const submitGoal = async () => {
	if (!newGoal.value.title.trim()) {
		uni.showToast({
			title: '请输入目标内容',
			icon: 'none'
		})
		return
	}
	
	if (!newGoal.value.target_date) {
		uni.showToast({
			title: '请选择目标日期',
			icon: 'none'
		})
		return
	}
	
	const userId = getUserId()
	if (!userId) return
	
	try {
		const db = uniCloud.database()
		const { result } = await db.collection('future_goals').add({
			user_id: userId,
			title: newGoal.value.title.trim(),
			description: newGoal.value.description.trim(),
			target_date: newGoal.value.target_date,
			status: 0,
			create_time: Date.now(),
			update_time: Date.now()
		})
		
		// 获取新创建的目标完整信息
		const { result: queryResult } = await db.collection('future_goals')
			.where({
				_id: result.id
			})
			.get()
		
		const createdGoal = queryResult.data[0]
		
		// 自动选中新创建的目标
		selectedGoalIds.value.push(createdGoal._id)
		goals.value.unshift(createdGoal)
		
		uni.showToast({
			title: '添加成功',
			icon: 'success'
		})
		
		// 重置表单
		newGoal.value = {
			title: '',
			description: '',
			target_date: ''
		}
		showAddGoal.value = false
		
	} catch (e) {
		console.error('添加目标失败:', e)
		uni.showToast({
			title: '添加失败',
			icon: 'none'
		})
	}
}

// 修改新建目标处理函数
const handleNewGoal = () => {
	showAddGoal.value = true
}
</script>

<style>
.goal-selector-popup {
	width: 100%;
	max-width: 100%;
	background-color: #fff;
	border-radius: 20rpx;
	overflow: hidden;
	box-sizing: border-box;
}

.popup-header {
	padding: 30rpx;
	display: flex;
	justify-content: space-between;
	align-items: center;
	border-bottom: 1rpx solid #eee;
}

.popup-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.close-btn {
	font-size: 40rpx;
	color: #999;
	padding: 0 20rpx;
}

.popup-content {
	max-height: 800rpx;
	display: flex;
	flex-direction: column;
	width: 100%;
	overflow-x: hidden;
}

.goals-list {
	flex: 1;
	max-height: 600rpx;
}

.goal-item {
	padding: 30rpx;
	border-bottom: 1rpx solid #eee;
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.goal-item.selected {
	background-color: #f5f5f5;
}

.goal-content {
	flex: 1;
}

.goal-title {
	font-size: 28rpx;
	color: #333;
	margin-bottom: 10rpx;
}

.goal-info {
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.goal-date {
	font-size: 24rpx;
	color: #666;
}

.goal-status {
	font-size: 24rpx;
	color: #4CAF50;
}

.goal-status.completed {
	color: #999;
}

.select-icon {
	font-size: 40rpx;
	color: #4CAF50;
	margin-left: 20rpx;
}

.loading-tip,
.error-tip,
.empty-tip {
	padding: 40rpx;
	text-align: center;
	color: #999;
	font-size: 28rpx;
}

.error-tip {
	color: #f44336;
}

.popup-footer {
	padding: 30rpx;
	display: flex;
	justify-content: space-between;
	gap: 20rpx;
	border-top: 1rpx solid #eee;
}

.footer-btn {
	flex: 1;
	height: 80rpx;
	line-height: 80rpx;
	text-align: center;
	border-radius: 10rpx;
	font-size: 28rpx;
}

.new-goal-btn {
	background-color: #f5f5f5;
	color: #333;
}

.confirm-btn {
	background-color: #4CAF50;
	color: #fff;
}

.confirm-btn:disabled {
	background-color: #ccc;
}

/* 添加目标弹窗样式 */
.add-goal-popup {
	background: #fff;
	border-radius: 24rpx;
	padding: 32rpx;
	width: 100%;
	box-sizing: border-box;
	max-width: 100%;
	overflow-x: hidden;
	
	.popup-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 32rpx;
		
		.popup-title {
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
	
	.popup-content {
		.input-group {
			margin-bottom: 24rpx;
			
			.label {
				font-size: 28rpx;
				color: #666;
				margin-bottom: 8rpx;
				display: block;
			}
			
			.input {
				width: 100%;
				height: 80rpx;
				background: #f5f5f5;
				border-radius: 12rpx;
				padding: 0 20rpx;
				font-size: 28rpx;
				color: #333;
			}
			
			.textarea {
				width: 100%;
				height: 160rpx;
				background: #f5f5f5;
				border-radius: 12rpx;
				padding: 20rpx;
				font-size: 28rpx;
				color: #333;
			}
			
			.picker {
				width: 100%;
				height: 80rpx;
				background: #f5f5f5;
				border-radius: 12rpx;
				padding: 0 20rpx;
				font-size: 28rpx;
				color: #333;
				display: flex;
				align-items: center;
			}
		}
		
		.submit-btn {
			width: 100%;
			height: 88rpx;
			background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
			border-radius: 44rpx;
			color: #fff;
			font-size: 32rpx;
			font-weight: bold;
			margin-top: 32rpx;
            box-sizing: border-box;
			
			&:active {
				opacity: 0.8;
			}
		}
	}
}
</style> 