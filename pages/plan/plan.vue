<template>
	<background></background>
	<statusBar>
		<view class="container">
			<!-- 每日计划 -->
			<view class="today-progress">
				<view class="progress-header">
					<view class="title-section">
						<text class="section-title">每日计划</text>
						<!-- 日期选择器 -->
						<date-picker v-model="selectedDate" :showDataIndicator="true" :datesWithData="datesWithData" />
					</view>
					<view class="view-switch">
						<view 
							class="switch-btn" 
							:class="{ active: viewMode === 'list' }"
							@click="viewMode = 'list'"
						>列表</view>
						<view 
							class="switch-btn" 
							:class="{ active: viewMode === 'chart' }"
							@click="viewMode = 'chart'"
						>图表</view>
					</view>
				</view>
				<view class="progress-content">
					<!-- 列表视图 -->
					<view v-if="viewMode === 'list'" class="progress-list">
						<!-- 添加状态筛选器 -->
						<view class="status-filter">
							<view 
								v-for="(label, status) in statusLabels" 
								:key="status"
								class="filter-btn"
								:class="{ active: selectedStatus === status }"
								@click="selectedStatus = status"
							>{{ label }}</view>
						</view>
						<!-- 添加滚动区域容器 -->
						<scroll-view class="progress-scroll" scroll-y>
							<view v-if="isLoading" class="loading-tip">
								加载中...
							</view>
							<view v-else-if="error" class="error-tip">
								{{error}}
							</view>
							<template v-else>
								<view class="progress-item" v-for="plan in filteredPlans" :key="plan._id" @click="handlePlanClick(plan)">
									<view class="progress-bar" :class="getPlanStatus(plan).class">
										<view class="progress-text">{{ plan.title || `${plan.subject}作业` }}</view>
										<view class="progress-info">
											<view class="progress-status">{{ getPlanStatus(plan).text }}</view>
										</view>
									</view>
								</view>
								<view v-if="filteredPlans.length === 0" class="empty-tip">
									{{ selectedStatus === 'all' ? '今日暂无计划' : '暂无相关计划' }}
								</view>
							</template>
						</scroll-view>
					</view>
					<!-- 图表视图 -->
					<view v-else class="chart-view">
						<view class="pie-container">
							<view class="pie-chart" :style="{ background: conicGradient }">
								<view class="pie-center">
									<text class="total-count">{{ todayPlans.length }}</text>
									<text class="total-label">总计划</text>
								</view>
							</view>
							<view class="status-legend">
								<view class="legend-item" v-for="(count, status) in planStatusCounts" :key="status">
									<view class="legend-dot" :class="status"></view>
									<text class="legend-count">{{ getStatusLabel(status) }}{{ count }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>

			<!-- 未来目标 -->
			<view class="future-goals-container">
				<view class="future-goals">
					<view class="goals-header">
						<text class="section-title">未来目标</text>
						<view class="add-goal-btn" @click="showAddGoal = true">
							<text class="add-icon">+</text>
							<text>添加目标</text>
						</view>
					</view>
					<scroll-view class="goals-list" scroll-y>
						<view v-if="isLoadingGoals" class="loading-tip">加载中...</view>
						<view v-else-if="goals.length === 0" class="empty-tip">暂无目标，点击右上角添加</view>
						<template v-else>
							<view class="goal-item" v-for="goal in goals" :key="goal._id" :class="{
								'completed': goal.status === 1,
								'urgent': isUrgent(goal.target_date) && goal.status === 0,
								'in-progress': !isUrgent(goal.target_date) && goal.status === 0
							}">
								<!-- 添加完成按钮 -->
								<view 
									v-if="goal.status === 0" 
									class="complete-btn"
									@click.stop="toggleGoalStatus(goal)"
								>✓</view>
								<!-- 修改为点击整体显示相关计划 -->
								<view class="goal-content" @click="showGoalPlans(goal)">
									<view class="goal-title">{{ goal.title }}</view>
									<view class="goal-info">
										<text class="goal-date">{{ formatGoalDate(goal.target_date) }}</text>
										<text class="goal-status" :class="{ completed: goal.status === 1 }">
											{{ goal.status === 1 ? '已完成' : '未完成' }}
										</text>
									</view>
								</view>
							</view>
							<view class="no-more-goals">没有更多目标了</view>
						</template>
					</scroll-view>
				</view>
			</view>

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
							<text class="label">目标截止日期</text>
							<picker 
								mode="date" 
								:value="formatPickerDate(newGoal.target_date)" 
								:start="formatPickerDate(Date.now())"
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

			<!-- 目标相关计划弹窗 -->
			<center-popup v-model:show="showGoalPlansPopup" :custom-style="{ zIndex: 100 }">
				<view class="goal-plans-popup">
					<view class="popup-header">
						<text class="popup-title">{{ selectedGoal?.title || '' }} - 相关计划</text>
						<text class="close-btn" @click="showGoalPlansPopup = false">×</text>
					</view>
					<view class="popup-content">
						<view v-if="isLoadingPlans" class="loading-tip">加载中...</view>
						<view v-else-if="goalPlans.length === 0" class="empty-tip">暂无相关计划</view>
						<scroll-view v-else class="plans-list" scroll-y>
							<view 
								v-for="plan in goalPlans" 
								:key="plan._id" 
								class="progress-item"
								:class="getPlanStatus(plan).class"
								@click="handlePlanClick(plan)"
							>
								<view class="progress-bar" :class="getPlanStatus(plan).class">
									<view class="progress-text">{{ plan.title || `${plan.subject}作业` }}</view>
									<view class="progress-info">
										<view class="progress-status">{{ getPlanStatus(plan).text }}</view>
									</view>
								</view>
							</view>
						</scroll-view>
					</view>
				</view>
			</center-popup>

			<!-- 计划详情弹窗 - 放在后面以确保在上层 -->
			<record-detail-popup
				v-model:show="showPlanDetail"
				:record="selectedPlan"
				@edit="handlePlanEdit"
				@delete="handlePlanDelete"
				:custom-style="{ zIndex: 200 }"
			/>
		</view>
	</statusBar>
</template>

<script setup>
	import { ref, computed, onMounted, watch } from 'vue'
	import {onShow} from '@dcloudio/uni-app'
	import background from '@/components/background/background.vue'
	import statusBar from '@/components/statusBar/statusBar.vue'
	import popup from '@/components/popup/popup.vue'
	import datePicker from '@/components/date-picker/date-picker.vue'
	
	// 添加今日计划相关的数据和方法
	const todayPlans = ref([])
	
	// 添加加载状态
	const isLoading = ref(false)
	const error = ref(null)
	
	// 添加视图模式状态
	const viewMode = ref('list')
	
	// 添加状态筛选相关的变量
	const selectedStatus = ref('all')
	const statusLabels = {
		all: '全部',
		in_progress: '进行中',
		expired: '未完成',
		not_started: '待开始',
		completed: '已完成'
	}
	
	// 添加日期选择相关的变量
	const showDatePicker = ref(false)
	const selectedDate = ref(new Date())
	const currentYear = ref(new Date().getFullYear())
	const currentMonth = ref(new Date().getMonth())
	
	// 计算日历天数
	const calendarDays = computed(() => {
		const days = []
		const firstDay = new Date(currentYear.value, currentMonth.value, 1)
		const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0)
		
		// 获取当前月第一天是星期几（0-6）
		const firstDayWeek = firstDay.getDay()
		
		// 添加上个月的日期
		const prevMonthLastDay = new Date(currentYear.value, currentMonth.value, 0).getDate()
		for (let i = firstDayWeek - 1; i >= 0; i--) {
			days.push({
				date: prevMonthLastDay - i,
				otherMonth: true,
				isToday: false,
				isSelected: false
			})
		}
		
		// 添加当前月的日期
		const today = new Date()
		for (let i = 1; i <= lastDay.getDate(); i++) {
			const currentDate = new Date(currentYear.value, currentMonth.value, i)
			days.push({
				date: i,
				otherMonth: false,
				isToday: currentDate.toDateString() === today.toDateString(),
				isSelected: currentDate.toDateString() === selectedDate.value.toDateString()
			})
		}
		
		// 添加下个月的日期
		const remainingDays = 42 - days.length // 保持6行7列的格式
		for (let i = 1; i <= remainingDays; i++) {
			days.push({
				date: i,
				otherMonth: true,
				isToday: false,
				isSelected: false
			})
		}
		
		return days
	})
	
	// 切换月份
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
		if (!day.otherMonth) {
			selectedDate.value = new Date(currentYear.value, currentMonth.value, day.date)
			showDatePicker.value = false
			fetchTodayPlans()
		}
	}
	
	// 处理关闭按钮点击
	const handleCloseClick = () => {
		showDatePicker.value = false
	}
	
	// 获取用户ID的函数
	const getUserId = () => {
		try {
			const userInfo = uni.getStorageSync('userInfo')
			return userInfo?._id || null
		} catch (e) {
			console.error('获取用户信息失败:', e)
			return null
		}
	}
	
	// 修改获取今日计划列表函数
	const fetchTodayPlans = async () => {
		if (!getUserId()) {
			todayPlans.value = []
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			})
			return
		}
		
		isLoading.value = true
		error.value = null
		
		try {
			const db = uniCloud.database()
			// 获取选中日期的开始和结束时间
			const selectedDay = new Date(selectedDate.value)
			selectedDay.setHours(0, 0, 0, 0)
			const nextDay = new Date(selectedDay)
			nextDay.setDate(nextDay.getDate() + 1)
			
			const { result } = await db.collection('study_records')
				.where({
					user_id: getUserId(),
					start_time: db.command.lte(nextDay.getTime()),
					end_time: db.command.gte(selectedDay.getTime())
				})
				.get()
			
			if (result.data) {
				// 对计划进行排序
				todayPlans.value = result.data.sort((a, b) => {
					const statusA = getPlanStatus(a).status
					const statusB = getPlanStatus(b).status
					
					// 定义状态优先级
					const priority = {
						'in_progress': 1,
						'expired': 2,
						'not_started': 3,
						'completed': 4
					}
					
					// 首先按状态优先级排序
					if (priority[statusA] !== priority[statusB]) {
						return priority[statusA] - priority[statusB]
					}
					
					// 如果状态相同，按开始时间排序
					return a.start_time - b.start_time
				})
			} else {
				todayPlans.value = []
			}
		} catch (e) {
			console.error('获取计划失败:', e)
			error.value = e.message
			uni.showToast({
				title: '获取计划失败',
				icon: 'none'
			})
		} finally {
			isLoading.value = false
		}
	}
	
	// 修改获取计划状态的函数
	const getPlanStatus = (plan) => {
		const now = Date.now()
		
		// 如果计划已完成
		if (plan.status === 1 || plan.status === 2) {
			// 判断是否按时完成
			if (plan.status === 1) {
				return {
					status: 'completed',
					subStatus: 'on_time',
					text: '已按时完成',
					class: 'completed on-time'
				}
			} else {
				return {
					status: 'completed',
					subStatus: 'delayed',
					text: '已延期完成',
					class: 'completed delayed'
				}
			}
		}
		
		// 如果计划未完成，判断是否在进行中
		if (now >= plan.start_time && now <= plan.end_time) {
			return {
				status: 'in_progress',
				text: '进行中',
				class: 'in-progress'
			}
		}
		
		// 如果计划未开始
		if (now < plan.start_time) {
			return {
				status: 'not_started',
				text: formatTime(plan.start_time),
				class: 'not-started'
			}
		}
		
		// 如果计划已过期但未完成
		return {
			status: 'expired',
			text: '未完成',
			class: 'expired'
		}
	}
	
	// 添加时间格式化函数
	const formatTime = (timestamp) => {
		const date = new Date(timestamp)
		const hours = String(date.getHours()).padStart(2, '0')
		const minutes = String(date.getMinutes()).padStart(2, '0')
		return `${hours}:${minutes}开始`
	}
	
	// 在 onMounted 中调用
	onMounted(() => {
		fetchTodayPlans()
		fetchGoals()
	})
	
	// 添加 onShow 生命周期钩子
	onShow(() => {
		fetchTodayPlans()
		fetchGoals()
	})
	
	// 修改计算计划状态数量的计算属性
	const planStatusCounts = computed(() => {
		const counts = {	
			completed_on_time: 0, // 按时完成
			completed_delayed: 0, // 延期完成
			in_progress: 0,
			not_started: 0,
			expired: 0
		}
		
		todayPlans.value.forEach(plan => {
			const status = getPlanStatus(plan)
			if (status.status === 'completed') {
				if (status.subStatus === 'on_time') {
					counts.completed_on_time++
				} else {
					counts.completed_delayed++
				}
			} else {
				counts[status.status]++
			}
		})
		
		return counts
	})
	
	// 修改计算饼图的计算属性
	const conicGradient = computed(() => {
		const total = todayPlans.value.length
		if (total === 0) return 'white'
		
		const colors = {
			completed_on_time: '#90EE90', // 浅绿色 - 按时完成
			completed_delayed: '#9370DB', // 紫色 - 延期完成
			in_progress: '#FFA500', // 橙色 - 进行中
			not_started: '#FFFFFF', // 白色 - 待开始
			expired: '#FF6347'  // 红色 - 未完成
		}
		
		let currentAngle = 0
		const gradientStops = []
		
		// 按照固定顺序处理状态
		const statusOrder = ['completed_on_time', 'completed_delayed', 'in_progress', 'not_started', 'expired']
		
		statusOrder.forEach(status => {
			const count = planStatusCounts.value[status]
			if (count === 0) return
			
			const percentage = (count / total) * 100
			const startAngle = currentAngle
			const endAngle = currentAngle + (percentage * 3.6)
			gradientStops.push(`${colors[status]} ${startAngle}deg ${endAngle}deg`)
			currentAngle = endAngle
		})
		
		return `conic-gradient(${gradientStops.join(', ')})`
	})
	
	// 修改获取状态标签的函数
	const getStatusLabel = (status) => {
		const labels = {
			completed_on_time: '已按时完成 ',
			completed_delayed: '已延期完成 ',
			in_progress: '进行中 ',
			not_started: '待开始 ',
			expired: '未完成 '
		}
		return labels[status] || ''
	}
	
	// 修改过滤后的计划列表计算属性
	const filteredPlans = computed(() => {
		if (selectedStatus.value === 'all') {
			return todayPlans.value
		}
		if (selectedStatus.value === 'completed') {
			// 已完成状态下显示所有已完成的计划（包括按时和延期）
			return todayPlans.value.filter(plan => plan.status === 1 || plan.status === 2)
		}
		return todayPlans.value.filter(plan => getPlanStatus(plan).status === selectedStatus.value)
	})

	// 未来目标相关
	const goals = ref([])
	const isLoadingGoals = ref(false)
	const showAddGoal = ref(false)
	const newGoal = ref({
		title: '',
		description: '',
		target_date: ''
	})

	// 获取目标列表
	const fetchGoals = async () => {
		if (!getUserId()) {
			goals.value = []
			return
		}
		
		isLoadingGoals.value = true
		try {
			const db = uniCloud.database()
			const { result } = await db.collection('future_goals')
				.where({
					user_id: getUserId()
				})
				.get()
			
			// 对目标进行排序：
			// 1. 未完成的紧急目标（3天内到期）
			// 2. 其他未完成目标（按截止日期升序）
			// 3. 已完成的目标（按完成时间降序）
			goals.value = (result.data || []).sort((a, b) => {
				// 首先按完成状态排序
				if (a.status !== b.status) {
					return a.status - b.status; // 未完成(0)在前，已完成(1)在后
				}
				
				// 对于未完成的目标
				if (a.status === 0) {
					const aIsUrgent = isUrgent(a.target_date);
					const bIsUrgent = isUrgent(b.target_date);
					
					// 如果紧急状态不同，紧急的排在前面
					if (aIsUrgent !== bIsUrgent) {
						return aIsUrgent ? -1 : 1;
					}
					
					// 如果紧急状态相同，按截止日期升序
					return a.target_date - b.target_date;
				}
				
				// 对于已完成的目标，按完成时间降序排序
				return b.update_time - a.update_time;
			})
		} catch (e) {
			console.error('获取目标失败:', e)
		} finally {
			isLoadingGoals.value = false
		}
	}

	// 修改格式化目标截止日期的函数
	const formatGoalDate = (timestamp) => {
		if (!timestamp) return ''
		const targetDate = new Date(timestamp)
		const today = new Date()
		today.setHours(0, 0, 0, 0)
		targetDate.setHours(0, 0, 0, 0)
		
		const diffTime = targetDate.getTime() - today.getTime()
		const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
		
		if (diffDays === 0) {
			return '今天截止'
		}
		return diffDays > 0 ? `还有${diffDays}天截止` : `已逾期${-diffDays}天`
	}

	// 格式化picker日期
	const formatPickerDate = (timestamp) => {
		if (!timestamp) {
			// 如果没有时间戳，返回今天的日期
			const today = new Date()
			const year = today.getFullYear()
			const month = String(today.getMonth() + 1).padStart(2, '0')
			const day = String(today.getDate()).padStart(2, '0')
			return `${year}-${month}-${day}`
		}
		
		const date = new Date(timestamp)
		const year = date.getFullYear()
		const month = String(date.getMonth() + 1).padStart(2, '0')
		const day = String(date.getDate()).padStart(2, '0')
		return `${year}-${month}-${day}`
	}

	// 处理目标截止日期选择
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
				title: '请选择目标截止日期',
				icon: 'none'
			})
			return
		}
		
		if (!getUserId()) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			})
			return
		}
		
		try {
			const db = uniCloud.database()
			await db.collection('future_goals').add({
				user_id: getUserId(),
				title: newGoal.value.title.trim(),
				description: newGoal.value.description.trim(),
				target_date: newGoal.value.target_date,
				status: 0,
				create_time: Date.now(),
				update_time: Date.now()
			})
			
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
			
			// 刷新目标列表
			fetchGoals()
		} catch (e) {
			console.error('添加目标失败:', e)
			uni.showToast({
				title: '添加失败',
				icon: 'none'
			})
		}
	}

	// 切换目标状态
	const toggleGoalStatus = async (goal) => {
		try {
			const db = uniCloud.database()
			await db.collection('future_goals').doc(goal._id).update({
				status: goal.status === 1 ? 0 : 1,
				update_time: Date.now()
			})
			
			// 刷新目标列表
			fetchGoals()
		} catch (e) {
			console.error('更新目标状态失败:', e)
			uni.showToast({
				title: '操作失败',
				icon: 'none'
			})
		}
	}

	// 添加记录详情相关的响应式变量
	const showPlanDetail = ref(false)
	const selectedPlan = ref(null)

	// 处理计划点击
	const handlePlanClick = (plan) => {
		selectedPlan.value = {
			...plan,  // 首先展开原始记录的所有字段
			type: plan.type || '学习计划', // 使用正确的类型
			title: plan.title || `${plan.subject}作业`,
			content: plan.content || '',
			start_time: plan.start_time,
			end_time: plan.end_time,
			create_time: plan.create_time || Date.now(),
			// 确保包含所有必要的字段
			subject: plan.subject || '',
			duration: plan.duration || 0,
			urgency_level: plan.urgency_level || 1,
			importance_level: plan.importance_level || 1,
			difficulty_level: plan.difficulty_level || 1,
			willingness: plan.willingness || 1,
			status: plan.status || 0,
			complete_time: plan.complete_time || null  // 添加完成时间字段
		}
		showPlanDetail.value = true
	}

	// 处理计划编辑
	const handlePlanEdit = (plan) => {
		// TODO: 实现编辑功能
		uni.showToast({
			title: '编辑功能开发中',
			icon: 'none'
		})
	}

	// 处理计划删除
	const handlePlanDelete = async (plan) => {
		try {
			const db = uniCloud.database()
			await db.collection('study_records').doc(plan._id).remove()
			
			uni.showToast({
				title: '删除成功',
				icon: 'success'
			})
			
			// 刷新计划列表
			await fetchGoalPlans(selectedGoal.value._id)
		} catch (e) {
			console.error('删除计划失败:', e)
			uni.showToast({
				title: '删除失败',
				icon: 'none'
			})
		}
	}

	// 添加 isUrgent 函数
	const isUrgent = (timestamp) => {
		if (!timestamp) return false
		const targetDate = new Date(timestamp)
		const today = new Date()
		today.setHours(0, 0, 0, 0)
		targetDate.setHours(0, 0, 0, 0)
		
		const diffTime = targetDate.getTime() - today.getTime()
		const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
		
		return diffDays <= 3 && diffDays > 0
	}

	// 添加目标相关计划的状态
	const showGoalPlansPopup = ref(false)
	const selectedGoal = ref(null)
	const goalPlans = ref([])
	const isLoadingPlans = ref(false)

	// 显示目标相关计划
	const showGoalPlans = async (goal) => {
		console.log('选中的目标:', goal) // 添加日志
		selectedGoal.value = goal
		showGoalPlansPopup.value = true
		await fetchGoalPlans(goal._id)
	}

	// 获取目标相关计划
	const fetchGoalPlans = async (goalId) => {
		isLoadingPlans.value = true
		try {
			const db = uniCloud.databaseForJQL() // 使用 JQL 数据库实例
			console.log('正在查询目标ID:', goalId)
			
			const res = await db.collection('study_records')
				.where({
					user_id: getUserId(),
					goal_ids: db.command.all([goalId])
				})
				.orderBy('start_time', 'asc')
				.get()
				
			console.log('查询结果:', res) // 添加日志
			goalPlans.value = res.data || []
			
		} catch (e) {
			console.error('获取计划失败:', e)
			uni.showToast({
				title: '获取计划失败',
				icon: 'none'
			})
			goalPlans.value = []
		} finally {
			isLoadingPlans.value = false
		}
	}

	// 格式化计划时间
	const formatPlanTime = (plan) => {
		const startDate = new Date(plan.start_time)
		const endDate = new Date(plan.end_time)
		const startHours = String(startDate.getHours()).padStart(2, '0')
		const startMinutes = String(startDate.getMinutes()).padStart(2, '0')
		const endHours = String(endDate.getHours()).padStart(2, '0')
		const endMinutes = String(endDate.getMinutes()).padStart(2, '0')
		return `${startHours}:${startMinutes}-${endHours}:${endMinutes}`
	}

	// 日期选择相关
	const datesWithData = ref([])

	// 获取有数据的日期
	const fetchDatesWithData = async () => {
		try {
			const userId = getUserId()
			if (!userId) return
			
			const db = uniCloud.databaseForJQL()
			const startOfMonth = new Date(selectedDate.value.getFullYear(), selectedDate.value.getMonth(), 1)
			const endOfMonth = new Date(selectedDate.value.getFullYear(), selectedDate.value.getMonth() + 1, 0)
			
			const { data } = await db.collection('study_records')
				.where(`user_id == '${userId}' && 
					create_time >= ${startOfMonth.getTime()} && 
					create_time <= ${endOfMonth.getTime()} &&
					type == '学习计划'`)
				.field('create_time')
				.get()
			
			datesWithData.value = data.map(record => new Date(record.create_time))
		} catch (e) {
			console.error('获取日期数据失败:', e)
		}
	}

	// 监听日期变化
	watch(selectedDate, () => {
		fetchTodayPlans()
		fetchDatesWithData()
	})

	onMounted(() => {
		fetchTodayPlans()
		fetchDatesWithData()
	})
</script>

<style lang="scss" scoped>
	.container {
		padding: 30rpx;
	}

	.section-title {
		font-size: 36rpx;
		font-weight: bold;
		margin-bottom: 0;
	}

	// 今日计划完成进度
	.today-progress {
		background: linear-gradient(180deg, #FFB6C1 0%, #FFC0CB 100%);
		border-radius: 50rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		padding: 20rpx;
		margin-bottom: 30rpx;
		height:45vh;
	}
	
	.progress-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 20rpx;
	}

	.view-switch {
		display: flex;
		gap: 20rpx;
		
		.switch-btn {
			padding: 8rpx 20rpx;
			font-size: 24rpx;
			color: #666;
		background: rgba(255, 255, 255, 0.3);
		border-radius: 20rpx;
			transition: all 0.3s;
			
			&.active {
				background: rgba(255, 255, 255, 0.8);
			color: #333;
			font-weight: bold;
			}
		}
	}

	.progress-content {
		display: flex;
	}

	.progress-list {
		flex: 1;
		height:calc(45vh - 100rpx);
		display: flex;
		flex-direction: column;
	}

	.progress-scroll {
		flex: 1;
		overflow: auto;
	}

	.progress-item {
		margin-bottom: 20rpx;
	}

	.progress-bar {
		background: rgba(255, 255, 255, 0.3);
		border-radius: 10rpx;
		padding: 10rpx 20rpx;
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 10rpx;
		box-sizing: border-box;
		height: auto;
		
		&.completed {
			&.on-time {
				background: rgba(144, 238, 144, 0.3); // 浅绿色背景 - 按时完成
			}
			
			&.delayed {
				background: rgba(147, 112, 219, 0.3); // 浅紫色背景 - 延期完成
			}
		}
		
		&.in-progress {
			background: rgba(255, 165, 0, 0.3); // 浅橙色背景
		}
		
		&.not-started {
			background: rgba(255, 255, 255, 0.5); // 浅白色背景
			border: 1rpx solid #767977;
		}
		
		&.expired {
			background: rgba(255, 99, 71, 0.3); // 浅红色背景
		}
	}

	.progress-info {
		display: flex;
		align-items: center;
		gap: 20rpx;
	}

	.progress-status {
		font-size: 24rpx;
		padding: 4rpx 12rpx;
		border-radius: 20rpx;
		background: rgba(255, 255, 255, 0.5);
		
		.completed.on-time & {
			color: #2e8b57; // 深绿色文字 - 按时完成
		}
		
		.completed.delayed & {
			color: #663399; // 深紫色文字 - 延期完成
		}
		
		.in-progress & {
			color: #ff8c00; // 深橙色文字
		}
		
		.not-started & {
			color: #666; // 灰色文字
		}
		
		.expired & {
			color: #dc143c; // 深红色文字
		}
	}

	.progress-text {
		font-size: 28rpx;
		color: #333;
		flex: 1;
		margin-right: 20rpx;
	}

	.progress-value {
		font-size: 24rpx;
		color: #666;
		white-space: nowrap;
	}

	// 未来目标
	.future-goals-container {
		background: linear-gradient(180deg, #B0C4DE 0%, #ADD8E6 100%);
		border-radius: 50rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		padding: 20rpx;
		margin-bottom: 30rpx;
		height:35vh;
	}

	.future-goals {
		.goals-header {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: 20rpx;
			
			.add-goal-btn {
				display: flex;
				align-items: center;
				gap: 4rpx;
				padding: 8rpx 20rpx;
				background: rgba(255, 255, 255, 0.3);
				border-radius: 30rpx;
				font-size: 28rpx;
				color: #333;
				
				.add-icon {
					font-size: 32rpx;
					font-weight: bold;
				}
			}
		}
		
		.goals-list {
			height: calc(35vh - 90rpx);
			.goal-item {
				position: relative;
				margin-left: 3%;
				margin-right: 3%;
				margin-top: 3%;
				margin-bottom: 20rpx;
				box-sizing: border-box;
				background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
				border-radius: 30rpx;
				box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
				padding: 20rpx;
				transition: all 0.3s;
				&:active {
					transform: scale(0.98);
				}
				
				&.completed {
					background: linear-gradient(135deg, #90EE90 0%, #32CD32 100%);
					
					.goal-title, .goal-date, .goal-status {
						color: #fff;
					}
				}
				
				&.urgent {
					background: linear-gradient(135deg, #FF6B6B 0%, #FF8F8F 100%);
					
					.goal-title, .goal-date, .goal-status {
						color: #fff;
					}
				}
				
				&.in-progress {
					background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
					
					.goal-title, .goal-date, .goal-status {
						color: #333;
					}
				}
				
				.goal-content {
					.goal-title {
						font-size: 32rpx;
						color: #333;
						margin-bottom: 10rpx;
						font-weight: bold;
					}
					
					.goal-info {
						display: flex;
						justify-content: space-between;
						align-items: center;
						font-size: 24rpx;
						
						.goal-date {
							color: #666;
						}
						
						.goal-status {
							padding: 4rpx 16rpx;
							background: rgba(255, 255, 255, 0.3);
							border-radius: 20rpx;
							color: #333;
							
							&.completed {
								color: #fff;
							}
						}
					}
				}

				.complete-btn {
					position: absolute;
					top: 10rpx;
					right: 10rpx;
					width: 40rpx;
					height: 40rpx;
					border-radius: 50%;
					background: rgba(255, 255, 255, 0.8);
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 24rpx;
					color: #666;
					z-index: 1;
					
					&:active {
						transform: scale(0.9);
					}
				}
			}
		}
	}

	// 添加状态筛选器样式
	.status-filter {
		display: flex;
		gap: 10rpx;
		padding: 0 20rpx 20rpx;
		flex-wrap: wrap;
		background-color: #FFB6C1; // 保持与背景色一致
		position: sticky;
		top: 0;
		z-index: 1;
		
		.filter-btn {
			padding: 8rpx 20rpx;
			font-size: 24rpx;
			color: #666;
			background: rgba(255, 255, 255, 0.3);
			border-radius: 20rpx;
			transition: all 0.3s;
			
			&.active {
				background: rgba(255, 255, 255, 0.8);
				color: #333;
				font-weight: bold;
			}
			
			&:active {
				opacity: 0.8;
			}
		}
	}

	.title-section {
		display: flex;
		align-items: center;
		gap: 10rpx;
	}

	.date-picker-btn {
		display: flex;
		align-items: center;
		background: rgba(255, 255, 255, 0.3);
		padding: 4rpx 16rpx;
		border-radius: 20rpx;
		
		.date-text {
			font-size: 28rpx;
			color: #333;
			margin-right: 8rpx;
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

	// 添加目标弹窗样式
	.add-goal-popup {
		background: #fff;
		border-radius: 24rpx 24rpx 0 0;
		padding: 32rpx;
		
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
				
				&:active {
					opacity: 0.8;
				}
			}
		}
	}

	.chart-view {
		flex: 1;
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 20rpx;
		
		.pie-container {
			display: flex;
			flex-direction: column;
			align-items: center;
			width: 100%;
			max-width: 600rpx;
		}
		
		.pie-chart {
			width: 400rpx;
			height: 400rpx;
			position: relative;
			border-radius: 50%;
			margin-bottom: 40rpx;
			background: white; // 添加白色背景
			
			.pie-center {
				position: absolute;
				top: 50%;
				left: 50%;
				transform: translate(-50%, -50%);
				width: 60%;
				height: 60%;
				background: white;
				border-radius: 50%;
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				box-shadow: 0 0 10rpx rgba(0, 0, 0, 0.1); // 添加轻微阴影
				
				.total-count {
					font-size: 60rpx;
					font-weight: bold;
					color: #333;
				}
				
				.total-label {
					font-size: 24rpx;
					color: #666;
					margin-top: 4rpx;
				}
			}
		}
		
		.status-legend {
			display: flex;
			flex-wrap: wrap; // 允许换行
			justify-content: center;
			gap: 20rpx; // 减小间距
			margin-top: 20rpx;
			padding: 0 10rpx;
			
			.legend-item {
				display: flex;
				align-items: center;
				gap: 8rpx;
				
				.legend-dot {
					width: 16rpx;
					height: 16rpx;
					border-radius: 50%;
					flex-shrink: 0;
					
					&.completed_on_time {
						background: #90EE90; // 浅绿色 - 按时完成
					}
					
					&.completed_delayed {
						background: #9370DB; // 紫色 - 延期完成
					}
					
					&.in_progress {
						background: #FFA500; // 橙色 - 进行中
					}
					
					&.not_started {
						background: #FFFFFF; // 白色 - 待开始
						border: 1px solid #666;
					}
					
					&.expired {
						background: #FF6347; // 红色 - 未完成
					}
				}
				
				.legend-count {
					font-size: 24rpx;
					color: #333;
					white-space: nowrap;
				}
			}
		}
	}

	.goal-item {
		position: relative;
		margin-left: 3%;
		margin-right: 3%;
		margin-top: 3%;
		margin-bottom: 20rpx;
		box-sizing: border-box;
		background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
		border-radius: 30rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		padding: 20rpx;
		transition: all 0.3s;

		.complete-btn {
			position: absolute;
			top: 10rpx;
			right: 10rpx;
			width: 40rpx;
			height: 40rpx;
			border-radius: 50%;
			background: rgba(255, 255, 255, 0.8);
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 24rpx;
			color: #666;
			z-index: 1;
			
			&:active {
				transform: scale(0.9);
			}
		}

		&.completed {
			background: linear-gradient(135deg, #90EE90 0%, #32CD32 100%);
			
			.goal-title, .goal-date, .goal-status {
				color: #fff;
			}
		}
		
		&.urgent {
			background: linear-gradient(135deg, #FF6B6B 0%, #FF8F8F 100%);
			
			.goal-title, .goal-date, .goal-status {
				color: #fff;
			}
		}
		
		&.in-progress {
			background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
			
			.goal-title, .goal-date, .goal-status {
				color: #333;
			}
		}
		
		.goal-content {
			.goal-title {
				font-size: 32rpx;
				color: #333;
				margin-bottom: 10rpx;
				font-weight: bold;
			}
			
			.goal-info {
				display: flex;
				justify-content: space-between;
				align-items: center;
				font-size: 24rpx;
				
				.goal-date {
					color: #666;
				}
				
				.goal-status {
					padding: 4rpx 16rpx;
					background: rgba(255, 255, 255, 0.3);
					border-radius: 20rpx;
					color: #333;
					
					&.completed {
						color: #fff;
					}
				}
			}
		}
	}

	.no-more-goals {
		text-align: center;
		padding: 20rpx;
		color: #999;
		font-size: 24rpx;
	}

	// 添加目标计划弹窗样式
	.goal-plans-popup {
		background: #fff;
		border-radius: 24rpx;
		width: 100%;
		max-height: 80vh;
		position: relative; // 添加相对定位
		z-index: 100; // 设置基础层级
		
		.popup-header {
			padding: 32rpx;
			display: flex;
			justify-content: space-between;
			align-items: center;
			border-bottom: 1px solid #f5f5f5;
			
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
			padding: 32rpx;
			
			.plans-list {
				max-height: 60vh;
			}
			
			.loading-tip, .empty-tip {
				text-align: center;
				padding: 40rpx;
				color: #999;
				font-size: 28rpx;
			}
		}
	}

	// 确保计划详情弹窗在上层
	:deep(.record-detail-popup) {
		z-index: 200; // 设置更高的层级
	}
</style>
