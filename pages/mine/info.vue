<template>
	<background></background>
	<statusBar>
		<view class="container">
			<view class="info-card">
				<!-- 头像 -->
				<view class="avatar-section">
					<image class="avatar" :src="userInfo.avatar" mode="aspectFill" @click="chooseAvatar"></image>
					<text class="change-avatar">点击更换头像</text>
				</view>
				
				<!-- 积分奖励提示 -->
				<view class="points-tip" v-if="!isLoading && userInfo.hasCompletedProfile === false">
					<uni-icons type="info-filled" size="16" color="#FF6B6B"></uni-icons>
					<text>完善个人信息可获得888积分奖励哦~</text>
				</view>
				
				<!-- 基本信息 -->
				<view class="info-section">
					<view class="info-item">
						<text class="label">手机号</text>
						<text class="value">{{userInfo.phone}}</text>
					</view>

					<view class="info-item">
						<text class="label">昵称</text>
						<input type="text" v-model="userInfo.nickname" :value="userInfo.nickname" placeholder="起个好听的名字吧" class="input" />
					</view>
					
					<view class="info-item">
						<text class="label">性别</text>
						<view class="picker" @click="showGenderPicker = 'show'">
							<text class="picker-text">{{userInfo.gender || '请选择'}}</text>
						</view>
					</view>
					
					<view class="info-item">
						<text class="label">生日</text>
						<view class="picker" @click="showPopup = 'show'">
							<text class="picker-text">{{userInfo.birthday ? formatDate(userInfo.birthday) : '请选择'}}</text>
						</view>
					</view>
					
					<view class="info-item">
						<text class="label">年级</text>
						<view class="picker" @click="showGradeEducationPicker = 'show'">
							<text class="picker-text">{{(userInfo.education && userInfo.grade) ? (userInfo.education + ' ' + userInfo.grade) : '请选择'}}</text>
						</view>
					</view>
					
					<view class="info-item">
						<text class="label">专业</text>
						<view class="picker" @click="showMajorSelection">
							<text class="picker-text">{{userInfo.major || '请选择'}}</text>
						</view>
					</view>
					
					<view class="info-item">
						<text class="label">学校</text>
						<view class="picker" @click="showUniversitySelection">
							<text class="picker-text">{{userInfo.university || '请选择'}}</text>
						</view>
					</view>
					
					<view class="info-item">
						<text class="label">MBTI</text>
						<view class="picker" @click="showMbtiPicker = 'show'">
							<text class="picker-text">{{userInfo.mbti || '请选择'}}</text>
						</view>
					</view>
					
					<view class="info-item motto-item">
						<text class="label">座右铭</text>
						<textarea
							v-model="userInfo.motto"
							placeholder="最多20字"
							class="textarea"
							maxlength="20"
							auto-height
						/>
					</view>
				</view>
				
				<!-- 保存按钮 -->
				<button class="save-btn" @click="saveUserInfo">保存</button>
			</view>
		</view>
	</statusBar>
	
	<!-- 日期选择器弹出层 -->
	<popup v-model:showOrNot="showPopup">
		<view class="picker-container">
			<view class="picker-header">
				<text class="cancel-btn" @click="onCancelDate">取消</text>
				<text class="header-title">生日</text>
				<text class="confirm-btn" @click="onConfirmDate">确认</text>
			</view>
			<view class="picker-body">
				<picker-view class="picker-view" :value="datePickerValue" @change="onDatePickerChange" :indicator-style="indicatorStyle" :mask-style="maskStyle">
					<picker-view-column>
						<view class="picker-item" v-for="year in years" :key="year">{{year}}年</view>
					</picker-view-column>
					<picker-view-column>
						<view class="picker-item" v-for="month in months" :key="month">{{month}}月</view>
					</picker-view-column>
					<picker-view-column>
						<view class="picker-item" v-for="day in days" :key="day">{{day}}日</view>
					</picker-view-column>
				</picker-view>
			</view>
		</view>
	</popup>
	
	<!-- 专业选择器弹出层 -->
	<popup v-model:showOrNot="showMajorPicker">
		<view class="picker-container">
			<view class="picker-header">
				<text class="cancel-btn" @click="showMajorPicker = 'hidden'">取消</text>
				<text class="header-title">专业</text>
				<text class="confirm-btn" @click="onMajorSubmit">确认</text>
			</view>
			<view class="search-box">
				<view class="input-wrapper">
					<uni-icons type="search" size="16" color="#666"></uni-icons>
					<input 
						type="text" 
						v-model="majorSearchKey" 
						placeholder="搜索专业" 
						class="search-input"
						confirm-type="search"
					/>
				</view>
			</view>
			<view class="picker-body">
				<scroll-view scroll-y class="scroll-view" style="height: 600rpx;">
					<view class="option-list">
						<view 
							class="option-item" 
							v-for="(option, index) in filteredMajorOptions" 
							:key="index"
							@click="onMajorConfirm(option)"
							:class="{ 'selected': option === userInfo.major }"
						>
							{{option}}
						</view>
						<view v-if="majorSearchKey && filteredMajorOptions.length === 0" class="empty-tip">
							未找到相关专业，可以在底部手动输入
						</view>
					</view>
				</scroll-view>
			</view>
			<view class="picker-footer">
				<view class="input-wrapper">
					<input 
						type="text" 
						v-model="userInfo.major"
						placeholder="未找到？在此手动输入" 
						class="search-input"
					/>
					<text class="clear-btn" @click="userInfo.major = ''" v-if="userInfo.major">清空</text>
					<text class="submit-btn" @click="onMajorSubmit">确定</text>
				</view>
				<text v-if="majorError" class="error-tip">{{majorError}}</text>
			</view>
		</view>
	</popup>
	
	<!-- 学校选择器弹出层 -->
	<popup v-model:showOrNot="showUniversityPicker">
		<view class="picker-container">
			<view class="picker-header">
				<text class="cancel-btn" @click="showUniversityPicker = 'hidden'">取消</text>
				<text class="header-title">学校</text>
				<text class="confirm-btn" @click="onUniversitySubmit">确认</text>
			</view>
			<view class="search-box">
				<view class="input-wrapper">
					<uni-icons type="search" size="16" color="#666"></uni-icons>
					<input 
						type="text" 
						v-model="universitySearchKey" 
						placeholder="搜索学校" 
						class="search-input"
						confirm-type="search"
					/>
				</view>
			</view>
			<view class="picker-body">
				<scroll-view scroll-y class="scroll-view" style="height: 600rpx;">
					<view class="option-list">
						<view 
							class="option-item" 
							v-for="(option, index) in filteredUniversityOptions" 
							:key="index"
							@click="onUniversityConfirm(option)"
							:class="{ 'selected': option === userInfo.university }"
						>
							{{option}}
						</view>
						<view v-if="universitySearchKey && filteredUniversityOptions.length === 0" class="empty-tip">
							未找到相关学校，可以在底部手动输入
						</view>
					</view>
				</scroll-view>
			</view>
			<view class="picker-footer">
				<view class="input-wrapper">
					<input 
						type="text" 
						v-model="userInfo.university"
						placeholder="未找到？在此手动输入" 
						class="search-input"
					/>
					<text class="clear-btn" @click="userInfo.university = ''" v-if="userInfo.university">清空</text>
					<text class="submit-btn" @click="onUniversitySubmit">确定</text>
				</view>
				<text v-if="universityError" class="error-tip">{{universityError}}</text>
			</view>
		</view>
	</popup>
	
	<!-- 性别选择器弹出层 -->
	<popup v-model:showOrNot="showGenderPicker">
		<view class="picker-container">
			<view class="picker-header">
				<text class="cancel-btn" @click="cancelGender">取消</text>
				<text class="header-title">性别</text>
				<text class="confirm-btn" @click="confirmGender">确认</text>
			</view>
			<view class="picker-body">
				<view class="option-list">
					<view 
						class="option-item" 
						v-for="(option, index) in genderOptions" 
						:key="index"
						@click="onGenderSelect(option)"
						:class="{ 'selected': option === tempGender }"
					>
						{{option}}
					</view>
				</view>
			</view>
		</view>
	</popup>
	
	<!-- 年级选择器弹出层 -->
	<popup v-model:showOrNot="showGradeEducationPicker">
		<view class="picker-container">
			<view class="picker-header">
				<text class="cancel-btn" @click="cancelGradeEducation">取消</text>
				<text class="header-title">年级</text>
				<text class="confirm-btn" @click="confirmGradeEducation">确认</text>
			</view>
			<view class="picker-body">
				<view class="grade-picker-content">
					<view class="grade-column">
						<view class="option-list">
							<view 
								class="option-item" 
								v-for="(option, index) in educationOptions" 
								:key="index"
								@click="onEducationSelect(option, index)"
								:class="{ 'selected': option === tempEducation }"
							>
								{{option}}
							</view>
						</view>
					</view>
					<view class="grade-column">
						<view class="option-list">
							<view 
								class="option-item" 
								v-for="(option, index) in gradeOptionsMap[tempEducation]" 
								:key="index"
								@click="onGradeSelect(option, index)"
								:class="{ 'selected': option === tempGrade }"
							>
								{{option}}
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
	</popup>
	
	<!-- MBTI选择器弹出层 -->
	<popup v-model:showOrNot="showMbtiPicker">
		<view class="picker-container">
			<view class="picker-header">
				<text class="cancel-btn" @click="cancelMbti">取消</text>
				<text class="header-title">MBTI</text>
				<text class="confirm-btn" @click="confirmMbti">确认</text>
			</view>
			<view class="picker-body">
				<view class="mbti-grid">
					<view class="mbti-row">
						<view class="mbti-cell">
							<view 
								class="mbti-option" 
								:class="{ 'selected': tempMbti[0] === 'I' }"
								@click="selectMbti(0, 'I')"
							>I</view>
							<view 
								class="mbti-option" 
								:class="{ 'selected': tempMbti[0] === 'E' }"
								@click="selectMbti(0, 'E')"
							>E</view>
						</view>
						<view class="mbti-cell">
							<view 
								class="mbti-option" 
								:class="{ 'selected': tempMbti[1] === 'N' }"
								@click="selectMbti(1, 'N')"
							>N</view>
							<view 
								class="mbti-option" 
								:class="{ 'selected': tempMbti[1] === 'S' }"
								@click="selectMbti(1, 'S')"
							>S</view>
						</view>
						<view class="mbti-cell">
							<view 
								class="mbti-option" 
								:class="{ 'selected': tempMbti[2] === 'F' }"
								@click="selectMbti(2, 'F')"
							>F</view>
							<view 
								class="mbti-option" 
								:class="{ 'selected': tempMbti[2] === 'T' }"
								@click="selectMbti(2, 'T')"
							>T</view>
						</view>
						<view class="mbti-cell">
							<view 
								class="mbti-option" 
								:class="{ 'selected': tempMbti[3] === 'P' }"
								@click="selectMbti(3, 'P')"
							>P</view>
							<view 
								class="mbti-option" 
								:class="{ 'selected': tempMbti[3] === 'J' }"
								@click="selectMbti(3, 'J')"
							>J</view>
						</view>
					</view>
				</view>
			</view>
		</view>
	</popup>
</template>

<script setup>
	import { ref, onMounted, computed, watch } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { getUserId } from '../../utils/auth.js'
	import db from '../../utils/request.js'
	
	// 用户信息默认值
	const defaultUserInfo = {
		avatar: '/static/mine/default.svg',
		nickname: '',
		phone: '',
		gender: '',
		birthday: null,
		education: '',
		grade: '',
		major: '',
		university: '',
		mbti: '',
		motto: '',
		hasCompletedProfile: null,
		points: 0,
		constellation: ''  // 添加星座字段默认值
	}
	
	// 用户信息
	const userInfo = ref({...defaultUserInfo})
	
	// 添加 loading 状态
	const isLoading = ref(true)
	
	// 弹出层控制
	const showPopup = ref('hidden')
	const showGenderPicker = ref('hidden')
	const showGradeEducationPicker = ref('hidden')
	const showMbtiPicker = ref('hidden')
	
	// 选项数据
	const genderOptions = ['男', '女']
	const educationOptions = ['本科', '硕士', '博士']
	const gradeOptionsMap = {
		'本科': ['大一', '大二', '大三', '大四'],
		'硕士': ['研一', '研二', '研三'],
		'博士': ['博一', '博二', '博三', '博四']
	}
	const mbtiColumns = [
		['I', 'E'],
		['N', 'S'],
		['F', 'T'],
		['P', 'J']
	]
	
	// 索引值
	const genderIndex = ref(0)
	const educationIndex = ref(0)
	const gradeIndex = ref(0)
	const mbtiIndex = ref([0, 0, 0, 0])
	
	// 日期选择器数据
	const years = Array.from({length: 30}, (_, i) => 1995 + i) // 1995-2024
	const months = Array.from({length: 12}, (_, i) => i + 1)
	const days = ref([])
	const datePickerValue = ref([0, 0, 0])
	
	// 更新天数
	const updateDays = (year, month) => {
		const daysInMonth = new Date(year, month, 0).getDate()
		days.value = Array.from({length: daysInMonth}, (_, i) => i + 1)
	}
	
	// 日期选择器事件处理
	const onDatePickerChange = (e) => {
		const values = e.detail.value
		const year = years[values[0]]
		const month = months[values[1]]
		
		// 更新天数
		updateDays(year, month)
		
		// 更新选中值
		datePickerValue.value = values
	}
	
	// 计算年龄
	const calculateAge = (birthday) => {
		if (!birthday) return 0
		const today = new Date()
		const birthDate = new Date(birthday)
		let age = today.getFullYear() - birthDate.getFullYear()
		const monthDiff = today.getMonth() - birthDate.getMonth()
		
		if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
			age--
		}
		return age
	}
	
	// 计算星座
	const calculateConstellation = (birthday) => {
		if (!birthday) return ''
		const month = birthday.getMonth() + 1
		const day = birthday.getDate()
		
		if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) {
			return "白羊座"
		} else if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) {
			return "金牛座"
		} else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) {
			return "双子座"
		} else if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) {
			return "巨蟹座"
		} else if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) {
			return "狮子座"
		} else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) {
			return "处女座"
		} else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) {
			return "天秤座"
		} else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) {
			return "天蝎座"
		} else if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) {
			return "射手座"
		} else if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) {
			return "摩羯座"
		} else if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) {
			return "水瓶座"
		} else if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) {
			return "双鱼座"
		}
		return ""
	}
	
	// 监听生日变化，更新年龄和星座
	watch(() => userInfo.value.birthday, (newBirthday) => {
		if (newBirthday) {
			userInfo.value.age = calculateAge(newBirthday)
			userInfo.value.constellation = calculateConstellation(newBirthday)
		} else {
			userInfo.value.age = 0
			userInfo.value.constellation = ''
		}
	})
	
	// 确认日期
	const onConfirmDate = () => {
		const year = years[datePickerValue.value[0]]
		const month = months[datePickerValue.value[1]]
		const day = days.value[datePickerValue.value[2]]
		
		userInfo.value.birthday = new Date(year, month - 1, day)
		userInfo.value.age = calculateAge(userInfo.value.birthday)
		showPopup.value = 'hidden'
	}
	
	// 取消选择
	const onCancelDate = () => {
		showPopup.value = 'hidden'
	}
	
	// 初始化日期选择器
	const initDatePicker = () => {
		const defaultYear = 2006
		const defaultMonth = 7  // 8月，因为月份从0开始计数
		const defaultDay = 17   // 18日，因为日期从0开始计数
		
		const yearIndex = years.findIndex(y => y === defaultYear)
		updateDays(defaultYear, defaultMonth + 1)
		datePickerValue.value = [yearIndex, defaultMonth, defaultDay]
	}
	
	// 监听选择器打开
	watch(() => showPopup.value, (newVal) => {
		if (newVal === 'show') {
			if (userInfo.value.birthday) {
				const birthday = userInfo.value.birthday
				const yearIndex = years.findIndex(y => y === birthday.getFullYear())
				const monthIndex = birthday.getMonth()
				
				// 先更新可选的天数
				updateDays(birthday.getFullYear(), monthIndex + 1)
				
				// 设置选中值
				const dayIndex = Math.min(birthday.getDate() - 1, days.value.length - 1)
				datePickerValue.value = [yearIndex, monthIndex, dayIndex]
			} else {
				initDatePicker()
			}
		}
	})
	
	// 格式化日期显示
	const formatDate = (date) => {
		if (!date) return '请选择'
		if (!(date instanceof Date) || isNaN(date)) {
			return '请选择'
		}
		return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
	}
	
	// 计算当前可选的年级选项
	const currentGradeOptions = computed(() => {
		return gradeOptionsMap[educationOptions[educationIndex.value]] || []
	})
	
	// 临时存储选择的值
	const tempEducation = ref('')
	const tempGrade = ref('')
	const tempMbti = ref(['', '', '', ''])
	
	// 年级选择处理
	const onEducationSelect = (education, index) => {
		tempEducation.value = education
		tempGrade.value = ''
	}
	
	const onGradeSelect = (grade, index) => {
		tempGrade.value = grade
	}
	
	const cancelGradeEducation = () => {
		tempEducation.value = ''
		tempGrade.value = ''
		showGradeEducationPicker.value = 'hidden'
	}
	
	const confirmGradeEducation = () => {
		if (tempEducation.value && tempGrade.value) {
			userInfo.value.education = tempEducation.value
			userInfo.value.grade = tempGrade.value
			showGradeEducationPicker.value = 'hidden'
		}
	}
	
	// MBTI选择处理
	const selectMbti = (index, value) => {
		tempMbti.value[index] = value
	}
	
	const cancelMbti = () => {
		tempMbti.value = ['', '', '', '']
		showMbtiPicker.value = 'hidden'
	}
	
	const confirmMbti = () => {
		if (tempMbti.value.every(v => v)) {
			userInfo.value.mbti = tempMbti.value.join('')
			showMbtiPicker.value = 'hidden'
		}
	}
	
	// 打开选择器时初始化临时值
	watch(() => showGradeEducationPicker.value, (newVal) => {
		if (newVal === 'show') {
			tempEducation.value = userInfo.value.education || ''
			tempGrade.value = userInfo.value.grade || ''
		}
	})
	
	watch(() => showMbtiPicker.value, (newVal) => {
		if (newVal === 'show') {
			if (userInfo.value.mbti) {
				tempMbti.value = userInfo.value.mbti.split('')
			} else {
				tempMbti.value = ['', '', '', '']
			}
		}
	})
	
	// 专业和学校选择器数据
	const showMajorPicker = ref('hidden')
	const showUniversityPicker = ref('hidden')
	
	// 专业列表（示例数据，可以根据需要修改或从后端获取）
	const majorOptions = [
		'计算机科学与技术',
		'软件工程',
		'人工智能',
		'数据科学与大数据技术',
		'网络工程',
		'信息安全',
		'物联网工程',
		'电子信息工程',
		'通信工程',
		'自动化',
		'机械工程',
		'电气工程',
		'土木工程',
		'化学工程',
		'生物工程',
		'环境工程',
		'工商管理',
		'市场营销',
		'会计学',
		'金融学',
		'经济学',
		'法学',
		'英语',
		'日语',
		'德语',
		'法语',
		'新闻传播学',
		'广告学',
		'艺术设计',
		'音乐表演'
	]
	
	// 学校列表
	const universityOptions = [
		'重庆大学',
		'清华大学',
		'北京大学',
		'浙江大学',
		'复旦大学',
		'上海交通大学',
		'南京大学',
		'中国科学技术大学',
		'哈尔滨工业大学',
		'西安交通大学',
		'武汉大学',
		'华中科技大学',
		'东南大学',
		'天津大学',
		'同济大学',
		'华南理工大学',
		'北京航空航天大学',
		'北京理工大学',
		'四川大学',
		'山东大学'
	]
	
	// 搜索关键字
	const majorSearchKey = ref('')
	const universitySearchKey = ref('')
	
	// 过滤后的选项列表
	const filteredMajorOptions = computed(() => {
		if (!majorSearchKey.value) return majorOptions
		return majorOptions.filter(option => 
			option.toLowerCase().includes(majorSearchKey.value.toLowerCase())
		)
	})
	
	const filteredUniversityOptions = computed(() => {
		if (!universitySearchKey.value) return universityOptions
		return universityOptions.filter(option => 
			option.toLowerCase().includes(universitySearchKey.value.toLowerCase())
		)
	})
	
	// 专业选择处理
	const onMajorConfirm = (major) => {
		userInfo.value.major = major
	}
	
	const majorError = ref('')
	const universityError = ref('')
	
	// 手动输入专业提交
	const onMajorSubmit = () => {
		if (!userInfo.value.major?.trim()) {
			majorError.value = '请输入专业名称'
			return
		}
		majorError.value = ''
		showMajorPicker.value = 'hidden'
	}
	
	// 手动输入学校提交
	const onUniversitySubmit = () => {
		if (!userInfo.value.university?.trim()) {
			universityError.value = '请输入学校名称'
			return
		}
		universityError.value = ''
		showUniversityPicker.value = 'hidden'
	}
	
	// 监听输入，清除错误提示
	watch(() => userInfo.value.major, () => {
		majorError.value = ''
	})
	
	watch(() => userInfo.value.university, () => {
		universityError.value = ''
	})
	
	// 学校选择处理
	const onUniversityConfirm = (university) => {
		userInfo.value.university = university
	}
	
	// 显示专业选择器
	const showMajorSelection = () => {
		majorSearchKey.value = ''  // 清空搜索关键字
		showMajorPicker.value = 'show'
	}
	
	// 显示学校选择器
	const showUniversitySelection = () => {
		universitySearchKey.value = ''  // 清空搜索关键字
		showUniversityPicker.value = 'show'
	}
	
	// 保存用户信息
	const saveUserInfo = async () => {
		try {
			const db = uniCloud.databaseForJQL()
			
			// 检查是否是首次完善资料
			const isFirstTimeComplete = !userInfo.value.hasCompletedProfile
			
			// 准备更新数据，移除_id字段
			const { _id, ...updateFields } = userInfo.value
			const updateData = {
				...updateFields,
				birthday: userInfo.value.birthday ? new Date(userInfo.value.birthday).toISOString() : null,
				hasCompletedProfile: true,
				// 如果是首次完善资料，添加积分奖励
				points: isFirstTimeComplete ? (userInfo.value.points || 0) + 888 : userInfo.value.points
			}
			
			// 获取原始数据进行比较
			const { data } = await db.collection('users')
				.where({
					_id: userInfo.value._id
				})
				.limit(1)
				.get()
			
			if (!data || data.length === 0) {
				throw new Error('用户数据不存在')
			}
			
			const originalData = data[0]
			
			// 比较数据是否有变化
			let hasChanges = false
			const fieldsToCompare = ['nickname', 'gender', 'birthday', 'education', 'grade', 'major', 'university', 'mbti', 'motto']
			
			for (const field of fieldsToCompare) {
				if (field === 'birthday') {
					const oldDate = originalData[field] ? new Date(originalData[field]).toISOString() : null
					const newDate = updateData[field]
					if (oldDate !== newDate) {
						hasChanges = true
						break
					}
				} else if (originalData[field] !== updateData[field]) {
					hasChanges = true
					break
				}
			}
			
			// 如果是首次完善资料，即使没有变化也要更新
			if (!hasChanges && !isFirstTimeComplete) {
				uni.showToast({
					title: '未做任何修改',
					icon: 'none'
				})
				setTimeout(() => {
					uni.navigateBack()
				}, 1500)
				return
			}
			
			const result = await db.collection('users')
				.where({
					_id: userInfo.value._id
				})
				.update(updateData)
			
			if (result.updated === 1) {
				// 保存到本地存储时需要保留_id
				const updatedUserInfo = {
					_id,
					...updateData
				}
				uni.setStorageSync('userInfo', updatedUserInfo)
				
				// 显示保存成功提示，如果是首次完善资料，显示积分奖励提示
				if (isFirstTimeComplete) {
					uni.showToast({
						title: '获得888积分',
						icon: 'success',
						duration: 2000
					})
				} else {
					uni.showToast({
						title: '保存成功',
						icon: 'success',
						duration: 2000
					})
				}
				
				// 延迟返回，让用户看到提示
				setTimeout(() => {
					uni.reLaunch({
						url:'/pages/mine/mine'
					})
				}, 1500)
			} else {
				throw new Error('更新失败')
			}
		} catch (e) {
			console.error(e)
			uni.showToast({
				title: '保存失败',
				icon: 'error',
				duration: 2000
			})
		}
	}
	
	// 获取用户信息
	const getUserInfo = async () => {
		try {
			isLoading.value = true
			const userId = getUserId()
			
			if (!userId) {
				uni.redirectTo({
					url: '/pages/mine/login'
				})
				return
			}
			
			const { data } = await db.collection('users')
				.where({
					_id: userId
				})
				.limit(1)
				.get()
			
			if (!data || data.length === 0) {
				throw new Error('用户数据不存在')
			}
			
			const userData = data[0]
			const birthday = userData.birthday ? new Date(userData.birthday) : null
			
			// 检查是否所有必填字段都已填写
			const hasCompletedProfile = !!(
				userData.nickname &&
				userData.gender &&
				userData.birthday &&
				userData.education &&
				userData.grade &&
				userData.major &&
				userData.university &&
				userData.mbti
			)
			
			userInfo.value = {
				...userInfo.value,
				_id: userData._id,
				phone: userData.phone,
				points: userData.points,
				hasCompletedProfile: hasCompletedProfile,
				avatar: userData.avatar || '/static/mine/default.svg',
				nickname: userData.nickname || '',
				gender: userData.gender || '',
				birthday: birthday,
				age: calculateAge(birthday),
				constellation: userData.constellation || calculateConstellation(birthday) || '',  // 获取或计算星座
				education: userData.education || '',
				grade: userData.grade || '',
				major: userData.major || '',
				university: userData.university || '',
				mbti: userData.mbti || '',
				motto: userData.motto || ''
			}
			
			// 初始化选择器状态
			if (birthday) {
				datePickerValue.value = [
					birthday.getFullYear() - 1995,
					birthday.getMonth(),
					birthday.getDate() - 1
				]
			}
			
			if (userData.education && userData.grade) {
				educationIndex.value = educationOptions.indexOf(userData.education)
				const gradeOptions = gradeOptionsMap[userData.education]
				gradeIndex.value = gradeOptions.indexOf(userData.grade)
			}
			
			if (userData.gender) {
				genderIndex.value = genderOptions.indexOf(userData.gender)
			}
			
			if (userData.mbti) {
				mbtiIndex.value = mbtiColumns.indexOf(userData.mbti)
			}
			
		} catch (e) {
			console.error(e)
			uni.showToast({
				title: '获取用户信息失败',
				icon: 'none'
			})
			setTimeout(() => {
				uni.navigateBack()
			}, 1500)
		} finally {
			isLoading.value = false
		}
	}
	
	// 性别选择处理
	const tempGender = ref('')
	
	const onGenderSelect = (gender) => {
		tempGender.value = gender
	}
	
	const cancelGender = () => {
		tempGender.value = ''
		showGenderPicker.value = 'hidden'
	}
	
	const confirmGender = () => {
		if (tempGender.value) {
			userInfo.value.gender = tempGender.value
			showGenderPicker.value = 'hidden'
		}
	}
	
	// 监听性别选择器打开
	watch(() => showGenderPicker.value, (newVal) => {
		if (newVal === 'show') {
			tempGender.value = userInfo.value.gender || ''
		}
	})
	
	// 选择头像
	const chooseAvatar = () => {
		uni.chooseImage({
			count: 1,
			sizeType: ['compressed'],
			sourceType: ['album', 'camera'],
			success: async (res) => {
				const tempFilePath = res.tempFilePaths[0]
				
				try {
					// 上传头像到云存储
					const uploadResult = await uniCloud.uploadFile({
						filePath: tempFilePath,
						cloudPath: `avatars/${Date.now()}-${Math.random().toString(36).slice(-6)}.jpg`
					})
					
					// 更新用户头像到数据库
					const db = uniCloud.databaseForJQL()
					const result = await db.collection('users')
						.where({
							_id: userInfo.value._id
						})
						.update({
							avatar: uploadResult.fileID
						})
					
					if (result.updated === 1) {
						// 更新本地状态
						userInfo.value.avatar = uploadResult.fileID
						// 更新本地存储
						const storedUserInfo = uni.getStorageSync('userInfo')
						uni.setStorageSync('userInfo', {
							...storedUserInfo,
							avatar: uploadResult.fileID
						})
						
						uni.showToast({
							title: '头像上传成功',
							icon: 'success'
						})
					} else {
						throw new Error('更新数据库失败')
					}
				} catch (error) {
					console.error('头像上传失败:', error)
					uni.showToast({
						title: '头像上传失败',
						icon: 'error'
					})
				}
			}
		})
	}
	
	// 添加选中项样式和遮罩样式
	const indicatorStyle = 'height: 88rpx; background-color: rgba(255, 107, 107, 0.1);'
	const maskStyle = 'background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0), rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.95));'
	
	// 重置用户信息到默认状态
	const resetUserInfo = () => {
		userInfo.value = {...defaultUserInfo}
		uni.removeStorageSync('userInfo')  // 清除本地存储的用户信息
		// 重置所有选择器的状态
		datePickerValue.value = [0, 0, 0]
		tempEducation.value = ''
		tempGrade.value = ''
		tempGender.value = ''
		tempMbti.value = ['', '', '', '']
		majorSearchKey.value = ''
		universitySearchKey.value = ''
	}
	
	// 在onLoad时获取用户数据
	onLoad(() => {
		getUserInfo()
	})
</script>

<style lang="scss" scoped>
	.container {
		padding: 30rpx;
	}
	
	.info-card {
		background: linear-gradient(135deg, #FFB6C1 0%, #FFC0CB 100%);
		border-radius: 50rpx;
		padding: 40rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
	}
	
	.avatar-section {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 40rpx;
		
		.avatar {
			width: 160rpx;
			height: 160rpx;
			border-radius: 80rpx;
			background: #FFF;
			margin-bottom: 20rpx;
		}
		
		.change-avatar {
			font-size: 24rpx;
			color: #666;
		}
	}
	
	.points-tip {
		display: flex;
		align-items: center;
		gap: 10rpx;
		padding: 20rpx 30rpx;
		background: rgba(255, 107, 107, 0.1);
		border-radius: 30rpx;
		margin-bottom: 40rpx;
		
		text {
			font-size: 26rpx;
			color: #FF6B6B;
		}
	}
	
	.info-section {
		.info-item {
			display: flex;
			align-items: center;
			margin-bottom: 30rpx;
			
			.label {
				width: 140rpx;
				font-size: 28rpx;
				color: #333;
			}
			
			.input {
				flex: 1;
				height: 60rpx;
				background: rgba(255, 255, 255, 0.3);
				border-radius: 30rpx;
				padding: 0 20rpx;
				font-size: 28rpx;
			}
			
			.value {
				flex: 1;
				font-size: 28rpx;
				color: #666;
			}
			
			.picker {
				flex: 1;
				height: 60rpx;
				background: rgba(255, 255, 255, 0.3);
				border-radius: 30rpx;
				padding: 0 20rpx;
				display: flex;
				align-items: center;
				
				.picker-text {
					font-size: 28rpx;
					color: #333;
				}
			}
		}
	}
	
	.save-btn {
		width: 100%;
		height: 88rpx;
		background: #FF6B6B;
		border-radius: 44rpx;
		color: #FFF;
		font-size: 32rpx;
		font-weight: bold;
		margin-top: 60rpx;
		
		&:active {
			opacity: 0.8;
		}
	}
	
	.picker-container {
		background-color: #fff;
		border-radius: 20rpx 20rpx 0 0;
		overflow: hidden;
		
		.picker-header {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 32rpx;
			border-bottom: 1rpx solid #eee;
			
			.header-title {
				font-size: 36rpx;
				font-weight: 500;
				color: #333;
			}
			
			.cancel-btn {
				color: #666;
				font-size: 32rpx;
				padding: 16rpx;
			}
			
			.confirm-btn {
				color: #FF6B6B;
				font-size: 32rpx;
				padding: 16rpx;
			}
		}
		
		.picker-body {
			padding: 32rpx;
			
			.picker-view {
				width: 100%;
				height: 400rpx;
			}
			
			.picker-item {
				line-height: 88rpx;
				font-size: 32rpx;
				color: #333;
				text-align: center;
			}
		}
	}
	
	.option-list {
		padding: 20rpx 0;
		
		.option-item {
			padding: 30rpx;
			text-align: center;
			font-size: 28rpx;
			color: #333;
			border-bottom: 1rpx solid #eee;
			
			&.selected {
				color: #FF6B6B;
				background-color: rgba(255, 107, 107, 0.1);
			}
		}
	}
	
	.grade-picker-content {
		display: flex;
		gap: 32rpx;
		padding: 0 32rpx;
		
		.grade-column {
			flex: 1;
			border-radius: 12rpx;
			border: 1rpx solid #eee;
			
			.option-list {
				display: flex;
				flex-direction: column;
				
				.option-item {
					padding: 32rpx;
					text-align: center;
					font-size: 28rpx;
					color: #333;
					border-bottom: 1rpx solid #eee;
					
					&:last-child {
						border-bottom: none;
					}
					
					&.selected {
						color: #FF6B6B;
						background-color: rgba(255, 107, 107, 0.1);
					}
				}
			}
		}
	}
	
	.mbti-grid {
		padding: 32rpx;
		
		.mbti-row {
			display: flex;
			justify-content: space-around;
			margin-bottom: 32rpx;
			
			.mbti-cell {
				display: flex;
				flex-direction: column;
				align-items: center;
				gap: 32rpx;
				
				.mbti-option {
					width: 100rpx;
					height: 100rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					border: 2rpx solid #eee;
					border-radius: 12rpx;
					font-size: 32rpx;
					color: #333;
					
					&.selected {
						background-color: #FF6B6B;
						color: #fff;
						border-color: #FF6B6B;
					}
				}
			}
		}
	}
	
	.motto-item {
		align-items: flex-start !important;
		
		.textarea {
			flex: 1;
			min-height: 120rpx;
			background: rgba(255, 255, 255, 0.3);
			border-radius: 30rpx;
			padding: 20rpx;
			font-size: 28rpx;
			width: 100%;
		}
	}
	
	.search-box {
		padding: 20rpx 30rpx;
		background-color: #fff;
		border-bottom: 1rpx solid #eee;
		
		.input-wrapper {
			display: flex;
			align-items: center;
			padding: 15rpx 25rpx;
			background-color: #efeff4;
			border-radius: 40rpx;
			
			.search-input {
				flex: 1;
				margin-left: 15rpx;
				font-size: 28rpx;
				background-color: transparent;
				
				&::placeholder {
					color: #999;
				}
			}
		}
	}
	
	.picker-footer {
		padding: 20rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		border-top: 1rpx solid #eee;
		background-color: #fff;
		
		.input-wrapper {
			width: 100%;
			display: flex;
			align-items: center;
			padding: 15rpx 25rpx;
			background-color: #efeff4;
			border-radius: 40rpx;
			margin-bottom: 10rpx;
			box-sizing: border-box;
			
			.search-input {
				flex: 1;
				font-size: 28rpx;
				background-color: transparent;
				text-align: left;
				margin-right: 15rpx;
				
				&::placeholder {
					color: #999;
				}
			}
			
			.clear-btn {
				font-size: 26rpx;
				color: #999;
				padding: 10rpx 20rpx;
				
				&:active {
					opacity: 0.7;
				}
			}
			
			.submit-btn {
				padding: 10rpx 30rpx;
				background-color: #FF6B6B;
				color: #fff;
				font-size: 26rpx;
				border-radius: 30rpx;
				margin-left: 10rpx;
				
				&:active {
					opacity: 0.8;
				}
			}
		}
		
		.error-tip {
			font-size: 24rpx;
			color: #FF6B6B;
			margin-top: 10rpx;
			align-self: flex-start;
			padding-left: 30rpx;
		}
	}
	
	.empty-tip {
		text-align: center;
		padding: 40rpx;
		color: #999;
		font-size: 28rpx;
	}
</style>