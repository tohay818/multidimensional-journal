<template>
	<popup 
		:showOrNot="show ? 'show' : 'hidden'" 
		@update:showOrNot="val => handleClose(val === 'show')"
	>
		<view class="record-detail-popup">
			<view class="popup-header">
				<text class="popup-title">{{ typeText }}</text>
				<text class="close-btn" @click="handleClose(false)">×</text>
			</view>
			
			<view class="popup-content">
				<!-- 基本信息部分 -->
				<view class="info-section" v-if="!isSportRecord && record?.type !== '支出' && record?.type !== '收入'">
					<view class="info-item" v-if="record?.type === '反思总结'">
						<text class="info-label">反思类型</text>
						<text class="info-value">{{ record.reflection_type }}</text>
					</view>

					<view class="info-item" v-if="record.title">
						<text class="info-label">标题</text>
						<view class="info-value-wrapper">
							<text class="info-value">{{ record.title }}</text>
						</view>
					</view>
					
					<view class="info-item" v-if="record?.type === '饮食记录'">
						<text class="info-label">餐型</text>
						<text class="info-value">{{ record.stage }}</text>
					</view>
					
					<view class="info-item" v-if="record?.type === '饮食记录'">
						<text class="info-label">食物</text>
						<text class="info-value">{{ record.content }}</text>
					</view>
					
					<view class="info-item" v-if="record?.type === '饮食记录'">
						<text class="info-label">金额</text>
						<text class="info-value">{{ record.amount }}</text>
					</view>

					<view class="info-item"  v-if="!record?.type === '饮食记录'">
						<text class="info-label">内容</text>
						<view class="info-value-wrapper">
							<text class="info-value">{{ record?.content }}</text>
						</view>
					</view>
					
					<view class="info-item" v-if="record?.type === '睡眠记录'">
						<text class="info-label">入睡时间</text>
						<text class="info-value">{{ formatTime(record.create_time) }}</text>
					</view>
					
					<!-- 修改目标绑定信息显示 -->
					<view class="info-item goal-binding" v-if="record.goal_ids && record.goal_ids.length > 0">
						<text class="info-label">绑定目标</text>
						<view class="goals-list">
							<view 
								v-for="(goalId, index) in record.goal_ids" 
								:key="goalId" 
								class="goal-item"
							>
								<text class="goal-title">{{ boundGoals[goalId]?.title || '加载中...' }}</text>
							</view>
						</view>
					</view>
					
					<indicator-radar-chart
						v-if="isStudyRecord"
						:record="record"
						class="radar-chart"
					/>
					
					<!-- 添加情绪标签显示 -->
					<view class="info-item" v-if="isThoughtRecord && record.emotions && record.emotions.length > 0">
						<text class="info-label">情绪标签</text>
						<view class="emotions-container">
							<text 
								v-for="(emotion, index) in record.emotions" 
								:key="index"
								class="emotion-tag"
							>{{ emotion }}</text>
						</view>
					</view>
				</view>
				
				<!-- 学习记录特有字段 -->
				<view class="info-section" v-if="isStudyRecord">
					<view class="section-header">
						<text class="section-title">学习情况</text>
						<text class="status-tag" :class="statusClass">{{ statusText }}</text>
					</view>
					<view class="info-item" v-if="record.duration">
						<text class="info-label">时长</text>
						<text class="info-value">{{ record.duration }}分钟</text>
					</view>
					<view class="info-item" v-if="record.start_time">
						<text class="info-label">开始时间</text>
						<view class="info-value-wrapper">
							<text class="info-value time">{{ formatDetailTime(record.start_time) }}</text>
						</view>
					</view>
					<view class="info-item" v-if="record.end_time">
						<text class="info-label">截止时间</text>
						<view class="info-value-wrapper">
							<text class="info-value time">{{ formatDetailTime(record.end_time) }}</text>
						</view>
					</view>
					<view class="info-item" v-if="(record.status === 1 || record.status === 2) && record.complete_time">
						<text class="info-label">完成时间</text>
						<text class="info-value time">{{ formatDetailTime(record.complete_time) }}</text>
					</view>
				</view>
				
				<!-- 运动记录特有字段 -->
				<view class="info-section" v-if="isSportRecord">
					<view class="section-header">
						<text class="section-title">运动情况</text>
						<text class="status-tag" :class="sportStatusClass">{{ sportStatusText }}</text>
					</view>
					<view class="info-item" v-if="record.duration">
						<text class="info-label">运动时长</text>
						<text class="info-value">{{ formatDuration(record.duration) }}</text>
					</view>
					<view class="info-item" v-if="record.subject">
						<text class="info-label">运动类型</text>
						<text class="info-value">{{ record.subject }}</text>
					</view>
					<view class="info-item" v-if="record.create_time">
						<text class="info-label">开始时间</text>
						<text class="info-value time">{{ formatDetailTime(record.create_time) }}</text>
					</view>
					<view class="info-item" v-if="record.end_time">
						<text class="info-label">结束时间</text>
						<text class="info-value time">{{ formatDetailTime(record.end_time) }}</text>
					</view>
				</view>
				
				<!-- 财务记录特有字段 -->
				<view class="info-section" v-if="record?.type === '支出' || record?.type === '收入'">
					<view class="info-item" v-if="record.recordType">
						<text class="info-label">分类</text>
						<text class="info-value">{{ record.recordType }}</text>
					</view>
					<view class="info-item">
						<text class="info-label">金额</text>
						<text class="info-value" :class="{ 'expense': record.type === '支出', 'income': record.type === '收入' }">
							{{ record.type === '收入' ? '+' : '-' }}{{ record.amount }}元
						</text>
					</view>
					<view class="info-item">
						<text class="info-label">交易时间</text>
						<text class="info-value time">{{ formatTime(record?.create_time) }}</text>
					</view>
				</view>
			</view>
			
			<view class="popup-footer">
				<button 
					class="footer-btn delete-btn" 
					@click="handleDelete"
					v-if="canDelete"
				>删除</button>
			</view>
		</view>
		
		<!-- 目标选择弹窗 -->
		<goal-selector-popup
			v-model:show="showGoalSelector"
			:currentGoalIds="record?.goal_ids"
			@select="handleGoalSelect"
			@new="handleNewGoal"
		/>
	</popup>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { getUserId } from '@/utils/auth.js'

const props = defineProps({
	show: {
		type: Boolean,
		required: true
	},
	record: {
		type: Object,
		default: () => null
	}
})

const emit = defineEmits(['update:show', 'edit', 'delete'])

// 判断是否为学习记录
const isStudyRecord = computed(() => {
    if (!props.record) return false
    // 检查多个可能的标识，确保运动记录不被误判为学习记录
    return (props.record.type === '学习计划' || 
           props.record.type === '作业清单') &&
           props.record.type !== '运动记录'  // 明确排除运动记录
})

// 判断是否为想法随记
const isThoughtRecord = computed(() => {
    if (!props.record) return false
    return props.record.type === '想法随记'
})

// 判断是否为运动记录
const isSportRecord = computed(() => {
    if (!props.record) return false
    return props.record.type === '运动记录' || props.record.type === '运动'
})

// 计算类型显示文本
const typeText = computed(() => {
    if (!props.record) return ''
    if (isSportRecord.value) {
        return '运动记录'  // 运动记录统一显示名称
    }
    // 其他记录的显示逻辑保持不变
    if (isStudyRecord.value) {
        if (props.record.subject) return `${props.record.subject}作业`
        if (props.record.studyType) return props.record.studyType
        return props.record.type
    }
    // 财务记录显示支出/收入
    if (props.record.type === '支出' || props.record.type === '收入') {
        return props.record.content || props.record.type
    }
    // 反思总结显示实际的反思阶段
    if (props.record.type === '反思总结') {
        return props.record.stage
    }
    return props.record.type ||''
})

// 检查是否可以编辑和删除（只能操作自己的记录）
const canEdit = computed(() => props.record?.user_id === getUserId())
const canDelete = computed(() => props.record?.user_id === getUserId())

// 格式化时间
const formatTime = (timestamp) => {
	if (!timestamp) return ''
	const date = new Date(timestamp)
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 只格式化时间部分
const formatTimeOnly = (timestamp) => {
	if (!timestamp) return ''
	const date = new Date(timestamp)
	return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 添加详细时间格式化函数
const formatDetailTime = (timestamp) => {
	if (!timestamp) return ''
	const date = new Date(timestamp)
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 添加状态相关的计算属性
const statusInfo = computed(() => {
    if (!props.record) return { text: '', class: '' }
    
    const now = Date.now()
    
    // 如果计划已完成
    if (props.record.status === 1 || props.record.status === 2) {
        // 判断是否按时完成
        if (props.record.status === 1) {
            return {
                text: '已按时完成',
                class: 'completed-on-time'
            }
        } else {
            return {
                text: '已延期完成',
                class: 'completed-delayed'
            }
        }
    }
    
    // 如果计划未完成，判断是否在进行中
    if (now >= props.record.start_time && now <= props.record.end_time) {
        return {
            text: '进行中',
            class: 'in-progress'
        }
    }
    
    // 如果计划未开始
    if (now < props.record.start_time) {
        return {
            text: '待开始',
            class: 'not-started'
        }
    }
    
    // 如果计划已过期但未完成
    return {
        text: '未完成',
        class: 'expired'
    }
})

const statusText = computed(() => statusInfo.value.text)
const statusClass = computed(() => statusInfo.value.class)

// 添加运动状态相关的计算属性
const sportStatusInfo = computed(() => {
    if (!props.record || !isSportRecord.value) return { text: '', class: '' }
    
    if (props.record.status === 'end') {
        return {
            text: '已结束',
            class: 'completed-on-time'
        }
    } else if (props.record.status === 'start') {
        return {
            text: '进行中',
            class: 'in-progress'
        }
    }
    
    return {
        text: '未开始',
        class: 'not-started'
    }
})

const sportStatusText = computed(() => sportStatusInfo.value.text)
const sportStatusClass = computed(() => sportStatusInfo.value.class)

// 添加时长格式化函数
const formatDuration = (seconds) => {
    if (!seconds) return '0分钟'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) {
        return `${minutes}分钟`
    }
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    return `${hours}小时${remainingMinutes > 0 ? remainingMinutes + '分钟' : ''}`
}

// 添加目标选择相关的状态
const showGoalSelector = ref(false)
const boundGoals = ref({})

// 加载绑定的目标信息
const loadBoundGoals = async () => {
    if (!props.record?.goal_ids?.length) return
    
    try {
        const db = uniCloud.database()
        const { result } = await db.collection('future_goals')
            .where({
                _id: db.command.in(props.record.goal_ids)
            })
            .get()
        
        // 将目标信息转换为以ID为key的对象
        const goalsMap = {}
        result.data.forEach(goal => {
            goalsMap[goal._id] = goal
        })
        boundGoals.value = goalsMap
    } catch (e) {
        console.error('加载目标信息失败:', e)
    }
}

// 监听记录变化，加载目标信息
watch(() => props.record?.goal_ids, (newVal) => {
    if (newVal?.length) {
        loadBoundGoals()
    } else {
        boundGoals.value = {}
    }
}, { immediate: true })

// 处理目标选择
const handleGoalSelect = async (goals) => {
    if (!props.record?._id) return
    
    try {
        const db = uniCloud.database()
        await db.collection('study_records')
            .doc(props.record._id)
            .update({
                goal_ids: goals.map(g => g._id)
            })
        
        // 更新本地数据
        const goalsMap = {}
        goals.forEach(goal => {
            goalsMap[goal._id] = goal
        })
        boundGoals.value = goalsMap
        
        uni.showToast({
            title: '绑定成功',
            icon: 'success'
        })
        
        // 通知父组件更新记录
        emit('edit')
    } catch (e) {
        console.error('绑定目标失败:', e)
        uni.showToast({
            title: '绑定失败',
            icon: 'error'
        })
    }
}

// 处理新建目标
const handleNewGoal = () => {
	// 显示添加目标弹窗
	uni.$emit('show-add-goal', {
		callback: (newGoal) => {
			// 自动绑定新创建的目标
			handleGoalSelect(newGoal)
		}
	})
}

// 处理关闭
const handleClose = (value) => {
    emit('update:show', value)
}

// 处理删除
const handleDelete = () => {
	uni.showModal({
		title: '确认删除',
		content: '确定要删除这条记录吗？',
		success: (res) => {
			if (res.confirm) {
				emit('delete', props.record)
				emit('update:show', false)
			}
		}
	})
}
</script>

<style lang="scss" scoped>
.radar-chart {
	width: 100%;
	height:300rpx;
	display: flex;
	justify-content: center;
	align-items: center;
	background: rgba(255, 255, 255, 0.8);
	border-radius: 20rpx;
	margin: 20rpx 0;
}

.record-detail-popup {
	width: 100%;
	height: 80vh;
	background: #fff;
	border-radius: 24rpx 24rpx 0 0;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

.popup-header {
	flex-shrink: 0;
	padding: 30rpx;
	background: #f8f9fa;
	border-bottom: 1rpx solid #eee;
	text-align: center;
	position: relative;
	
	.popup-title {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
	}
	
	.close-btn {
		position: absolute;
		right: 30rpx;
		top: 50%;
		transform: translateY(-50%);
		font-size: 40rpx;
		color: #999;
		width: 60rpx;
		height: 60rpx;
		line-height: 60rpx;
		text-align: center;
		
		&:active {
			opacity: 0.7;
		}
	}
}

.popup-content {
	flex: 1;
	overflow-y: auto;
	-webkit-overflow-scrolling: touch;
}

.popup-footer {
	flex-shrink: 0;
	padding: 20rpx 30rpx;
	background: #fff;
	border-top: 1rpx solid #eee;
	display: flex;
	gap: 20rpx;
	
	.footer-btn {
		flex: 1;
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		border-radius: 44rpx;
		font-size: 28rpx;
		margin: 0;
		
		&.delete-btn {
			background: #f8f9fa;
			color: #ff3b30;
		}
	}
}

.info-section {
	padding: 20rpx 30rpx;
	
	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 20rpx;
		
		.section-title {
			font-size: 28rpx;
			color: #666;
			padding-left: 20rpx;
			border-left: 6rpx solid #007AFF;
		}
		
		.status-tag {
			font-size: 24rpx;
			padding: 4rpx 16rpx;
			border-radius: 20rpx;
			
			&.completed-on-time {
				background: rgba(144, 238, 144, 0.3);
				color: #2e8b57;
			}
			
			&.completed-delayed {
				background: rgba(147, 112, 219, 0.3);
				color: #663399;
			}
			
			&.in-progress {
				background: rgba(255, 165, 0, 0.3);
				color: #ff8c00;
			}
			
			&.not-started {
				background: rgba(255, 255, 255, 0.3);
				color: #666;
				border: 1px solid #ddd;
			}
			
			&.expired {
				background: rgba(255, 99, 71, 0.3);
				color: #dc143c;
			}
		}
	}
	
	.section-title {
		font-size: 28rpx;
		color: #666;
		margin-bottom: 20rpx;
		padding-left: 20rpx;
		border-left: 6rpx solid #007AFF;
	}
	
	.info-item {
		padding: 20rpx;
		background: #f8f9fa;
		border-radius: 12rpx;
		margin-bottom: 16rpx;
		
		.info-label {
			font-size: 26rpx;
			color: #666;
			margin-bottom: 10rpx;
			display: block;
		}
		
		.info-value {
			font-size: 30rpx;
			color: #333;
			word-break: break-all;
			
			&.time {
				color: #666;
				font-size: 28rpx;
			}
			
			&.income {
				color: #4cd964;
			}
			
			&.expense {
				color: #ff3b30;
			}
		}
	}

	.emotions-container {
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx;
		
		.emotion-tag {
			font-size: 24rpx;
			padding: 4rpx 16rpx;
			background: rgba(0, 122, 255, 0.1);
			color: #007AFF;
			border-radius: 20rpx;
		}
	}

	.goal-binding {
		.goal-info {
			display: flex;
			align-items: center;
			gap: 20rpx;
		}

		.goal-title {
			font-size: 28rpx;
			color: #333;
			flex: 1;
		}

		.change-goal-btn,
		.bind-goal-btn {
			font-size: 24rpx;
			color: #4CAF50;
			padding: 4rpx 16rpx;
			border: 1rpx solid #4CAF50;
			border-radius: 20rpx;
		}

		.bind-goal-btn {
			color: #666;
			border-color: #666;
		}
	}
}

.goals-list {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
}

.goal-item {
    background: #f8f9fa;
    padding: 12rpx 16rpx;
    border-radius: 8rpx;
}

.goal-title {
    font-size: 28rpx;
    color: #333;
}

.info-value-wrapper {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.info-value {
  font-size: 30rpx;
  color: #333;
  word-break: break-all;
  
  &.time {
    color: #666;
    font-size: 28rpx;
  }
}
</style> 