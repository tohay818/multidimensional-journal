<template>
	<background></background>
	<statusBar>
		<view class="container">
			<!-- 顶部搜索和日期选择区域 -->
			<view class="header">
				<!-- 搜索框 -->
				<view class="input-wrapper">
					<input v-model="searchText" @input="handleSearch" class="input" type="text" placeholder="你想找什么？" />
					<uni-icons type="search" size="30"></uni-icons>
				</view>
				<!-- 日期选择器 -->
				<date-picker v-model="selectedDate" :showDataIndicator="true" :datesWithData="datesWithData" />
			</view>

			<!-- 类型筛选器 -->
			<view class="filter-tabs">
				<view 
					v-for="(label, type) in filterLabels" 
					:key="type"
					class="filter-tab"
					:class="{ 
						active: selectedFilters.includes(type),
						[type]: selectedFilters.includes(type)
					}"
					@click="setFilter(type)"
				>{{ label }}</view>
			</view>

			<!-- 记录列表 -->
			<scroll-view 
				class="records-list" 
				scroll-y 
				@scrolltolower="loadMoreRecords"
				refresher-enabled
				:refresher-triggered="isRefreshing"
				@refresherpulling="onPulling"
				@refresherrefresh="onRefresh"
			>
				<view v-if="isLoading && !isLoadingMore" class="loading-tip">加载中...</view>
				<template v-else>
					<view 
						class="notice-item" 
						v-for="record in filteredRecords" 
						:key="record._id"
						@click="handleRecordClick(record)"
					>
						<text class="notice-dot" :class="getRecordClass(record)"></text>
						<text class="notice-text">{{ formatRecordContent(record) }}</text>
						<view class="notice-actions">
							<text class="notice-time">{{ formatRecordTime(record.create_time) }}</text>
							<!-- 修改结束运动按钮 -->
							<button 
								v-if="record.type === '运动记录' && record.status === 'start'"
								class="action-btn end-btn"
								@click.stop="handleEndExercise(record)"
							>结束</button>
						</view>
					</view>
					<view v-if="isLoadingMore" class="loading-more">加载更多...</view>
					<view v-else-if="noMoreData" class="no-more">没有更多记录了</view>
				</template>
			</scroll-view>
		</view>
	</statusBar>

	<!-- 记录详情弹窗 -->
	<record-detail-popup
		v-model:show="showRecordDetail"
		:record="selectedRecord"
		@edit="handleRecordEdit"
		@delete="handleRecordDelete"
	/>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { getUserId } from '@/utils/auth'
import background from '@/components/background/background.vue'
import statusBar from '@/components/statusBar/statusBar.vue'
import popup from '@/components/popup/popup.vue'
import recordDetailPopup from '@/components/record-detail-popup/record-detail-popup.vue'
import datePicker from '@/components/date-picker/date-picker.vue'

// 搜索相关
const searchText = ref('')
const handleSearch = () => {
	fetchRecords() // 重新获取记录
}

// 日期选择相关
const selectedDate = ref(new Date())
const datesWithData = ref([])

// 获取有数据的日期
const fetchDatesWithData = async () => {
	try {
		const userId = getUserId()
		if (!userId) return
		
		const db = uniCloud.databaseForJQL()
		const collections = ['study_records', 'thought_records', 'sport_records', 'finance_records', 'health_records']
		const startOfMonth = new Date(selectedDate.value.getFullYear(), selectedDate.value.getMonth(), 1)
		const endOfMonth = new Date(selectedDate.value.getFullYear(), selectedDate.value.getMonth() + 1, 0)
		
		const promises = collections.map(collection => {
			return db.collection(collection)
				.where(`user_id == '${userId}' && 
					create_time >= ${startOfMonth.getTime()} && 
					create_time <= ${endOfMonth.getTime()}`)
				.field('create_time')
				.get()
		})
		
		const results = await Promise.all(promises)
		const dates = new Set()
		
		results.forEach(result => {
			result.data.forEach(record => {
				dates.add(new Date(record.create_time).toDateString())
			})
		})
		
		datesWithData.value = Array.from(dates).map(dateStr => new Date(dateStr))
	} catch (e) {
		console.error('获取日期数据失败:', e)
	}
}

// 监听日期变化
watch(selectedDate, () => {
	fetchRecords()
	fetchDatesWithData()
})

// 分页相关
const pageSize = 20
const currentPage = ref(1)
const noMoreData = ref(false)
const isLoadingMore = ref(false)

// 记录相关
const records = ref([])
const isLoading = ref(false)
const isRefreshing = ref(false)
const showRecordDetail = ref(false)
const selectedRecord = ref(null)

// 筛选相关
const filterLabels = ref({
	study: '学习',
	thought: '思想',
	sport: '运动',
	finance: '财务',
	diet: '作息',
	other: '其他'
})
const selectedFilters = ref(['study']) // 默认选中学习

// 设置筛选器
const setFilter = (filter) => {
	selectedFilters.value = [filter]
	fetchRecords() // 重新获取记录
}

// 格式化选中日期
const formatSelectedDate = computed(() => {
	const date = selectedDate.value
	const today = new Date()
	
	if (date.toDateString() === today.toDateString()) {
		return '今天'
	}
	
	return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
})

// 生成日历数据
const calendarDays = computed(() => {
	// ... 从 plan.vue 复制日历生成逻辑
})

// 改变月份
const changeMonth = (delta) => {
	// ... 从 plan.vue 复制改变月份逻辑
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
	selectedDate.value = new Date(currentYear.value, currentMonth.value, day.date)
	fetchRecords()
}

// 获取记录
const fetchRecords = async (loadMore = false) => {
	if (loadMore) {
		isLoadingMore.value = true
	} else {
		isLoading.value = true
		currentPage.value = 1
		records.value = []
	}

	try {
		const userId = getUserId()
		if (!userId) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			})
			return
		}

		const db = uniCloud.databaseForJQL()
		const collections = ['study_records', 'thought_records', 'sport_records', 'finance_records', 'health_records']
		const startOfDay = new Date(selectedDate.value)
		startOfDay.setHours(0, 0, 0, 0)
		const endOfDay = new Date(selectedDate.value)
		endOfDay.setHours(23, 59, 59, 999)

		const promises = collections.map(collection => {
			let query = db.collection(collection)
				.where(`user_id == '${userId}' && 
					create_time >= ${startOfDay.getTime()} && 
					create_time <= ${endOfDay.getTime()}`)
				.field('_id, user_id, type, title, content, create_time, update_time, ' + 
					'subject, duration, start_time, end_time, studyType, ' +
					'urgency_level, importance_level, difficulty_level, willingness, status, complete_time, ' +
					'exerciseType, distance, calories, ' +
					'amount, recordType, ' +
					'sleepTime, wakeTime, sleepQuality, ' +
					'reflectionType, thoughtType, emotions, reflection_type, stage, ' +
					'images, tags')
				.skip((currentPage.value - 1) * pageSize)
				.limit(pageSize)
				.orderBy('create_time desc')
			
			if (searchText.value) {
				query = query.where(`title.indexOf('${searchText.value}') > -1 || content.indexOf('${searchText.value}') > -1`)
			}
			
			return query.get()
		})

		const results = await Promise.all(promises)
		const newRecords = results.flatMap(result => result.data)
			.sort((a, b) => b.create_time - a.create_time)

		if (loadMore) {
			records.value.push(...newRecords)
		} else {
			records.value = newRecords
		}

		noMoreData.value = newRecords.length < pageSize
	} catch (e) {
		console.error('获取记录失败:', e)
		uni.showToast({
			title: `获取失败: ${e.message}`,
			icon: 'none'
		})
	} finally {
		isLoading.value = false
		isLoadingMore.value = false
		isRefreshing.value = false
	}
}

// 加载更多记录
const loadMoreRecords = () => {
	if (isLoadingMore.value || noMoreData.value) return
	currentPage.value++
	fetchRecords(true)
}

// 下拉刷新
const onPulling = () => {
	// 可以添加一些视觉反馈
}

const onRefresh = async () => {
	isRefreshing.value = true
	await fetchRecords()
	isRefreshing.value = false
}

// 处理记录点击
const handleRecordClick = (record) => {
	selectedRecord.value = record
	showRecordDetail.value = true
}

// 处理记录编辑
const handleRecordEdit = (record) => {
	// TODO: 实现编辑功能
}

// 处理记录删除
const handleRecordDelete = async (record) => {
	try {
		const db = uniCloud.database()
		await db.collection(getCollectionName(record.type)).doc(record._id).remove()
		
		uni.showToast({
			title: '删除成功',
			icon: 'success'
		})
		
		fetchRecords()
	} catch (e) {
		console.error('删除记录失败:', e)
		uni.showToast({
			title: '删除失败',
			icon: 'none'
		})
	}
}

// 根据记录类型获取集合名称
const getCollectionName = (type) => {
	switch (type) {
		case '学习计划':
		case '作业清单':
			return 'study_records'
		case '想法随记':
		case '反思总结':
			return 'thought_records'
		case '运动记录':
			return 'sport_records'
		case '支出':
		case '收入':
			return 'finance_records'
		case '饮食记录':
		case '睡眠记录':
			return 'health_records'
		default:
			return ''
	}
}

// 添加定时器相关的状态
const timer = ref(null)
const currentTime = ref(Date.now())

// 更新当前时间
const startTimer = () => {
	timer.value = setInterval(() => {
		currentTime.value = Date.now()
	}, 1000)
}

// 在组件挂载时启动定时器
onMounted(() => {
	fetchRecords()
	fetchDatesWithData()
	startTimer()
})

// 在组件卸载时清除定时器
onUnmounted(() => {
	if (timer.value) {
		clearInterval(timer.value)
		timer.value = null
	}
})

// 从 index.vue 复用这些函数
const formatRecordContent = (record) => {
	if (!record || !record.type) {
		console.warn('Invalid record:', record)
		return '未知记录'
	}

	switch(record.type) {
		case '学习计划':
			return `${record.type}-${record.title}`
		case '作业清单':
			return `${record.subject}作业`
		case '想法随记':
			return `${record.type}-${record.title}`
		case '反思总结':
			return  `${record.stage}-${record.reflection_type}-${record.title}`
		case '运动记录':
			if (record.status === 'start') {
				const duration = Math.floor((currentTime.value - record.create_time) / 1000)
				const hours = Math.floor(duration / 3600)
				const minutes = Math.floor((duration % 3600) / 60)
				const seconds = duration % 60
				const timeStr = hours > 0 
					? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
					: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
				return `${record.subject}中... ${timeStr}`
			} else {
				const hours = Math.floor(record.duration / 3600)
				const minutes = Math.floor((record.duration % 3600) / 60)
				const seconds = record.duration % 60
				const timeStr = hours > 0 
					? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
					: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
				return `${record.subject} ${timeStr}`
			}
		case '支出':
			return `支出-${record.type}-${record.recordType}（${record.amount}元）`
		case '收入':
			return `${record.recordType || ''}: +${record.amount || 0}元`
		case '饮食记录':
			return `${record.stage}-${record.content}（${record.amount}元）`
		case '睡眠记录':
			return `入睡`
		default:
			return record.title || record.content || `${record.type || '未知'}记录`
	}
}

const formatRecordTime = (timestamp) => {
	const date = new Date(timestamp)
	const hours = date.getHours().toString().padStart(2, '0')
	const minutes = date.getMinutes().toString().padStart(2, '0')
	return `${hours}:${minutes}`
}

const getRecordClass = (record) => {
	switch(record.type) {
		case '学习计划':
		case '作业清单':
			return 'study'
		case '想法随记':
		case '反思总结':
			return 'thought'
		case '运动记录':
			return 'sport'
		case '支出':
		case '收入':
			return 'finance'
		case '饮食记录':
		case '睡眠记录':
			return 'diet'
		default:
			return 'other'
	}
}

const filteredRecords = computed(() => {
	if (!records.value) return []
	
	return records.value.filter(record => {
		// 根据选中的过滤器筛选记录
		const recordType = getRecordClass(record)
		return selectedFilters.value.includes(recordType)
	})
})

// 添加处理结束运动的函数
const handleEndExercise = async (record) => {
	try {
		const db = uniCloud.database()
		const now = Date.now()
		const duration = Math.floor((now - record.create_time) / 1000) // 计算持续时间（秒）
		
		await db.collection('sport_records').doc(record._id).update({
			status: 'end',
			duration: duration,
			end_time: now,
			update_time: now
		})
		
		uni.showToast({
			title: '运动已结束',
			icon: 'success'
		})
		
		// 刷新记录列表
		fetchRecords()
	} catch (e) {
		console.error('结束运动失败:', e)
		uni.showToast({
			title: '操作失败',
			icon: 'none'
		})
	}
}
</script>

<style lang="scss" scoped>
.container {
	padding: 32rpx;
}

.header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20rpx;
	
	.input-wrapper{
		display: flex;
		align-items: center;
		padding: 10rpx 20rpx;
		background-color: #efeff4;
		border-radius: 40rpx;
		margin-right: 20rpx;
		flex: 1;
		.input{
			font-family: 'PingFang SC';
			font-size: 40rpx;
			flex: 1;
			background-color: #efeff4;
		}
	}
	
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
}

.filter-tabs {
    display: flex;
    margin-bottom: 20rpx;
    overflow-x: auto;
    white-space: nowrap;
    
    .filter-tab {
        padding: 10rpx 30rpx;
        margin-right: 10rpx;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 30rpx;
        font-size: 28rpx;
        &.active {
			color: #fff;
			font-weight: bold;
			box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
            &.study {
            	background: #3d5fc9;
            }
            
            &.thought {
            	background: #d13d72;
            }
            
            &.sport {
            	background: #e69b15;
            }
            
            &.finance {
            	background: #e65d1a;
            }
            
            &.diet {
            	background: #3eb83e;
            }
            
            &.other {
            	background: #6a3cb5;
            }
        }
    }
}
.records-list {
	flex: 1;
	
	.notice-item {
		display: flex;
		align-items: center;
		padding: 20rpx;
		margin-bottom: 20rpx;
		background: rgba(255, 255, 255, 0.3);
		border-radius: 16rpx;
		
		.notice-dot {
			width: 12rpx;
			height: 12rpx;
			border-radius: 50%;
			margin-right: 20rpx;
			
			&.study { background-color: #409EFF; }
			&.thought { background-color: #67C23A; }
			&.sport { background-color: #E6A23C; }
			&.finance { background-color: #909399; }
			&.diet { background-color: #F56C6C; }
			&.other { background-color: #909399; }
		}
		
		.notice-text {
			flex: 1;
			font-size: 28rpx;
			color: #333;
		}
		
		.notice-actions {
			display: flex;
			align-items: center;
			
			.notice-time {
				font-size: 24rpx;
				color: #999;
				margin-right: 20rpx;
			}
			
			.action-btn {
				font-size: 24rpx;
				padding: 4rpx 16rpx;
				border-radius: 20rpx;
				margin: 0;
				line-height: 1.5;
				
				&.end-btn {
					background: #ff4d4f;
					color: #fff;
				}
			}
		}
	}
}

.loading-tip, .loading-more, .no-more {
	text-align: center;
	padding: 20rpx;
	color: #999;
	font-size: 28rpx;
}

// 日历弹窗样式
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
						background-color: #3d5fc9;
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