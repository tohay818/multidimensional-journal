<template>
	<center-popup :show="show" :maskClick="onClose">
		<view class="partner-filter">
			<view class="partner-filter__header">
				<text class="partner-filter__title">设置筛选条件</text>
				<text class="partner-filter__close" @click="onClose">×</text>
			</view>
			
			<view class="partner-filter__content">
				<!-- 自我介绍 -->
				<view class="filter-item">
					<text class="filter-item__label">自我介绍</text>
					<textarea
						class="filter-item__textarea"
						v-model="formData.selfintro"
						placeholder="来介绍一下你自己吧~展现真实的性格特点，更容易遇到志同道合的搭子哦（不超过100字）"
						:maxlength="100"
					/>
				</view>
				
				<!-- 兴趣爱好标签 -->
				<view class="filter-item">
					<text class="filter-item__label">兴趣爱好标签（1-3个）</text>
					<view class="filter-item__tags">
						<view 
							v-for="tag in interestTags" 
							:key="tag"
							:class="['tag', {'tag--selected': formData.interests.includes(tag)}]"
							@click="toggleInterest(tag)"
						>
							{{ tag }}
						</view>
					</view>
				</view>
				
				<!-- 对搭子的期待 -->
				<view class="filter-item">
					<text class="filter-item__label">对搭子的期待</text>
					
					<!-- 性别 -->
					<view class="filter-sub-item">
						<text class="filter-sub-item__label">性别</text>
						<picker 
							:value="genderIndex" 
							:range="genderOptions"
							@change="onGenderChange"
						>
							<view class="picker">
								{{ formData.require.gender || '请选择' }}
							</view>
						</picker>
					</view>
					
					<!-- 年龄 -->
					<view class="filter-sub-item">
						<text class="filter-sub-item__label">年龄</text>
						<picker 
							:value="ageIndex" 
							:range="ageOptions"
							@change="onAgeChange"
						>
							<view class="picker">
								{{ formData.require.age || '请选择' }}
							</view>
						</picker>
					</view>
					
					<!-- 星座 -->
					<view class="filter-sub-item">
						<text class="filter-sub-item__label">星座</text>
						<picker 
							:value="constellationIndex" 
							:range="constellationOptions"
							@change="onConstellationChange"
						>
							<view class="picker">
								{{ formData.require.constellation || '请选择' }}
							</view>
						</picker>
					</view>
					
					<!-- 学校 -->
					<view class="filter-sub-item">
						<text class="filter-sub-item__label">是否同校</text>
						<switch 
							:checked="isSameSchool"
							@change="onSameSchoolChange"
							color="#FACC5B"
						/>
					</view>
					
					<!-- 学历 -->
					<view class="filter-sub-item">
						<text class="filter-sub-item__label">学历</text>
						<picker 
							:value="educationIndex" 
							:range="educationOptions"
							@change="onEducationChange"
						>
							<view class="picker">
								{{ formData.require.education || '请选择' }}
							</view>
						</picker>
					</view>
					
					<!-- 专业 -->
					<view class="filter-sub-item">
						<text class="filter-sub-item__label">专业</text>
						<picker 
							:value="majorIndex" 
							:range="majorOptions"
							@change="onMajorChange"
						>
							<view class="picker">
								{{ formData.require.major || '请选择' }}
							</view>
						</picker>
					</view>
					
					<!-- MBTI -->
					<view class="filter-sub-item">
						<text class="filter-sub-item__label">MBTI</text>
						<picker 
							:value="mbtiIndex" 
							:range="mbtiOptions"
							@change="onMbtiChange"
						>
							<view class="picker">
								{{ formData.require.mbti || '请选择' }}
							</view>
						</picker>
					</view>
					
					<!-- 期望兴趣爱好 -->
					<view class="filter-sub-item">
						<text class="filter-sub-item__label">期望兴趣爱好（1-3个）</text>
						<view class="filter-item__tags">
							<view 
								v-for="tag in interestTags" 
								:key="tag"
								:class="['tag', {'tag--selected': formData.require.interests.includes(tag)}]"
								@click="toggleRequireInterest(tag)"
							>
								{{ tag }}
							</view>
						</view>
					</view>
				</view>
			</view>
			
			<view class="partner-filter__footer">
				<button 
					class="submit-btn" 
					:disabled="!isFormValid"
					@click="onSubmit"
				>
					确认
				</button>
			</view>
		</view>
	</center-popup>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
	show: {
		type: Boolean,
		default: false
	}
});

const emit = defineEmits(['close', 'submit']);

// 表单数据
const formData = ref({
	selfintro: '',
	interests: [],
	require: {
		gender: '',
		age: '',
		constellation: '',
		school: '',
		education: '',
		major: '',
		mbti: '',
		interests: []
	}
});

// 兴趣爱好标签
const interestTags = [
	'运动', '音乐', '电影', '阅读', '旅行',
	'摄影', '美食', '游戏', '绘画', '编程'
];

// 选项数据
const genderOptions = ['男', '女'];
const ageOptions = ['18-20', '21-23', '24-26', '27+'];
const constellationOptions = [
	'白羊座', '金牛座', '双子座', '巨蟹座',
	'狮子座', '处女座', '天秤座', '天蝎座',
	'射手座', '摩羯座', '水瓶座', '双鱼座'
];
const educationOptions = ['本科', '硕士', '博士'];
const majorOptions = ['理工', '文史', '经管', '医学', '艺术', '其他'];
const mbtiOptions = [
	'INTJ', 'INTP', 'ENTJ', 'ENTP',
	'INFJ', 'INFP', 'ENFJ', 'ENFP',
	'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
	'ISTP', 'ISFP', 'ESTP', 'ESFP'
];

// 索引
const genderIndex = ref(-1);
const ageIndex = ref(-1);
const constellationIndex = ref(-1);
const educationIndex = ref(-1);
const majorIndex = ref(-1);
const mbtiIndex = ref(-1);

// 是否同校
const isSameSchool = ref(false);

// 切换兴趣爱好
const toggleInterest = (tag) => {
	const index = formData.value.interests.indexOf(tag);
	if (index === -1) {
		if (formData.value.interests.length < 3) {
			formData.value.interests.push(tag);
		}
	} else {
		formData.value.interests.splice(index, 1);
	}
};

// 切换期望兴趣爱好
const toggleRequireInterest = (tag) => {
	const index = formData.value.require.interests.indexOf(tag);
	if (index === -1) {
		if (formData.value.require.interests.length < 3) {
			formData.value.require.interests.push(tag);
		}
	} else {
		formData.value.require.interests.splice(index, 1);
	}
};

// 选择器改变事件
const onGenderChange = (e) => {
	genderIndex.value = e.detail.value;
	formData.value.require.gender = genderOptions[e.detail.value];
};

const onAgeChange = (e) => {
	ageIndex.value = e.detail.value;
	formData.value.require.age = ageOptions[e.detail.value];
};

const onConstellationChange = (e) => {
	constellationIndex.value = e.detail.value;
	formData.value.require.constellation = constellationOptions[e.detail.value];
};

const onSameSchoolChange = (e) => {
	isSameSchool.value = e.detail.value;
	formData.value.require.school = e.detail.value ? '同校' : 'notNecessary';
};

const onEducationChange = (e) => {
	educationIndex.value = e.detail.value;
	formData.value.require.education = educationOptions[e.detail.value];
};

const onMajorChange = (e) => {
	majorIndex.value = e.detail.value;
	formData.value.require.major = majorOptions[e.detail.value];
};

const onMbtiChange = (e) => {
	mbtiIndex.value = e.detail.value;
	formData.value.require.mbti = mbtiOptions[e.detail.value];
};

// 表单验证
const isFormValid = computed(() => {
	return (
		formData.value.selfintro.length > 0 &&
		formData.value.interests.length >= 1 &&
		formData.value.require.gender &&
		formData.value.require.age &&
		formData.value.require.constellation &&
		formData.value.require.school &&
		formData.value.require.education &&
		formData.value.require.major &&
		formData.value.require.mbti &&
		formData.value.require.interests.length >= 1
	);
});

// 关闭
const onClose = () => {
	emit('close');
};

// 提交
const onSubmit = () => {
	if (isFormValid.value) {
		emit('submit', formData.value);
		onClose();
	}
};
</script>

<style lang="scss" scoped>
.partner-filter {
	padding: 30rpx;
	
	&__header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 30rpx;
	}
	
	&__title {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
	}
	
	&__close {
		font-size: 40rpx;
		color: #999;
		padding: 0 20rpx;
	}
	
	&__content {
		max-height: 60vh;
		overflow-y: auto;
	}
	
	&__footer {
		margin-top: 30rpx;
		padding-top: 20rpx;
		border-top: 1px solid #eee;
	}
}

.filter-item {
	margin-bottom: 30rpx;
	
	&__label {
		display: block;
		font-size: 28rpx;
		color: #333;
		margin-bottom: 20rpx;
	}
	
	&__textarea {
		width: 100%;
		height: 180rpx;
		padding: 20rpx;
		background-color: #f8f8f8;
		border-radius: 12rpx;
		font-size: 28rpx;
	}
	
	&__tags {
		display: flex;
		flex-wrap: wrap;
		gap: 20rpx;
	}
}

.filter-sub-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20rpx;
	
	&__label {
		font-size: 28rpx;
		color: #666;
	}
	
	.picker {
		font-size: 28rpx;
		color: #333;
		padding: 10rpx 20rpx;
		background-color: #f8f8f8;
		border-radius: 8rpx;
		min-width: 160rpx;
		text-align: center;
	}
}

.tag {
	padding: 10rpx 20rpx;
	background-color: #f8f8f8;
	border-radius: 8rpx;
	font-size: 24rpx;
	color: #666;
	
	&--selected {
		background-color: #FACC5B;
		color: #fff;
	}
}

.submit-btn {
	width: 100%;
	height: 80rpx;
	line-height: 80rpx;
	text-align: center;
	background-color: #FACC5B;
	color: #fff;
	border-radius: 40rpx;
	font-size: 32rpx;
	
	&[disabled] {
		opacity: 0.6;
	}
}
</style> 