<template>
	<statusBar>
		<view class="layout"></view>
		<image src='/static/back1.png' class="back" @click="back"></image>
		<image src='/static/button/menu.svg' class="menu" @click="menu"></image>
		<view class="ellipase1"></view>
		<view class="ellipase2"></view>
		<view class="ellipase3"></view>
		<view class="ellipase4"></view>
		<view class="ellipase5"></view>
		<view class="ellipase6"></view>
		<view class="ellipase7"></view>
		<view class="ellipase8"></view>
		<view class="ellipase9"></view>
		<view class="ellipase10"></view>
		<view class="ellipase11"></view>
		<view class="ellipase12"></view>
		<view class="ellipase13" :class="{'ellipase13-active': isAnimating}">
			<view v-if="matchedPartner" class="matched-partner">
				<image class="matched-partner__avatar" :src="matchedPartner.avatar" mode="aspectFill"></image>
				<text class="matched-partner__name">{{ matchedPartner.nickname }}</text>
				<view class="matched-partner__actions">
					<button class="action-btn action-btn--reject" @click="rejectMatch">换一个</button>
					<button class="action-btn action-btn--accept" @click="acceptMatch">接受</button>
				</view>
			</view>
		</view>
		<view class="ellipase14"></view>
		<view class="ellipase15"></view>
		<view class="ellipase16"></view>
		<view class="mask" v-if="isAnimating" @click="cancelMatch"></view>
		<view class="start" @click="start">
			<image src='/static/share/start.svg'></image>
		</view>
		
		<!-- 筛选条件组件 -->
		<partner-filter
			:show="showFilter"
			@close="closeFilter"
			@submit="submitFilter"
		/>
		
		<!-- 搭子详情弹窗 -->
		<center-popup :show="showDetailPopup" :maskClick="closePartnerDetail">
			<view class="partner-detail">
				<view class="partner-detail__header">
					<text class="partner-detail__title">搭子详情</text>
					<text class="partner-detail__close" @click="closePartnerDetail">×</text>
				</view>
				<view class="partner-detail__content" v-if="matchedPartner">
					<view class="detail-item">
						<text class="detail-item__label">性别</text>
						<text class="detail-item__value">{{ matchedPartner.gender }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">年龄</text>
						<text class="detail-item__value">{{ matchedPartner.age }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">星座</text>
						<text class="detail-item__value">{{ matchedPartner.constellation }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">学校</text>
						<text class="detail-item__value">{{ matchedPartner.school }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">学历</text>
						<text class="detail-item__value">{{ matchedPartner.education }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">专业</text>
						<text class="detail-item__value">{{ matchedPartner.major }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">MBTI</text>
						<text class="detail-item__value">{{ matchedPartner.mbti }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">兴趣爱好</text>
						<view class="detail-item__tags">
							<text v-for="tag in matchedPartner.interests" :key="tag" class="tag">{{ tag }}</text>
						</view>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">自我介绍</text>
						<text class="detail-item__intro">{{ matchedPartner.selfintro }}</text>
					</view>
				</view>
			</view>
		</center-popup>
	</statusBar>
</template>

<script setup>
import { ref } from 'vue';
import {onLoad} from '@dcloudio/uni-app'
import { getUserId } from '../../utils/auth.js'

const isAnimating = ref(false);
const showFilter = ref(false);
const showDetailPopup = ref(false);

// 当前匹配到的搭子信息
const matchedPartner = ref(null);
// 当前用户的筛选条件
const currentFilter = ref(null);

// 返回
const back = () => uni.navigateBack();

// 菜单
const menu = () => {
	uni.showActionSheet({
		itemList: ['设置筛选条件', '评价与反馈'],
		success: (res) => {
			if (res.tapIndex === 0) {
				showFilter.value = true;
			}
		}
	});
};

// 计算 Jaccard 相似度
const calculateJaccardSimilarity = (requirements, partner) => {
	// 确保参数有效
	if (!requirements || !partner) {
		return 0;
	}

	let score = 0;
	const weights = {
		gender: 0.2,
		age: 0.1,
		constellation: 0.1,
		school: 0.1,
		education: 0.1,
		major: 0.1,
		mbti: 0.1,
		interests: 0.2
	};
	
	// 性别匹配
	if (requirements.require?.gender === partner.gender) {
		score += weights.gender;
	}
	
	// 年龄匹配
	if (requirements.require?.age === partner.age) {
		score += weights.age;
	}
	
	// 星座匹配
	if (requirements.require?.constellation === partner.constellation) {
		score += weights.constellation;
	}
	
	// 学校匹配
	if (requirements.require?.school === 'notNecessary' || requirements.require?.school === partner.school) {
		score += weights.school;
	}
	
	// 学历匹配
	if (requirements.require?.age === partner.education) {
		score += weights.education;
	}
	
	// 专业匹配
	if (requirements.require?.major === partner.major) {
		score += weights.major;
	}
	
	// MBTI匹配
	if (requirements.require?.mbti === partner.mbti) {
		score += weights.mbti;
	}
	
	// 兴趣爱好匹配（使用 Jaccard 相似系数）
	if (Array.isArray(requirements.require?.interests) && Array.isArray(partner.interests)) {
		const intersectionSize = requirements.require.interests.filter(interest => 
			partner.interests.includes(interest)
		).length;
		const unionSize = [...new Set([...requirements.require.interests, ...partner.interests])].length;
		if (unionSize > 0) {
			const interestSimilarity = intersectionSize / unionSize;
			score += weights.interests * interestSimilarity;
		}
	}
	
	return score;
};

// 开始匹配
const start = async () => {
	if (!currentFilter.value) {
		showFilter.value = true;
		return;
	}
	
	isAnimating.value = true;
	
	try {
		const db = uniCloud.database();
		const dbCmd = db.command;
		const $ = db.command.aggregate;
		
		// 获取所有可能的搭子
		const { result } = await db.collection('partners')
			.aggregate()
			.lookup({
				from: 'users',
				let: {
					user_id: '$user_id'
				},
				pipeline: $.pipeline()
					.match({
						$expr: {
							$eq: ['$_id', '$$user_id']
						}
					})
					.project({
						_id: 1,
						nickname: 1,
						avatar: 1,
						gender: 1,
						age: 1,
						constellation: 1,
						university: 1,
						education: 1,
						major: 1,
						mbti: 1
					})
					.done(),
				as: 'user_info'
			})
			.match({
				user_id: dbCmd.neq(getUserId())
			})
			.end();
			
		if (result.data && result.data.length > 0) {
			// 计算相似度并排序
			const sortedPartners = result.data
				.filter(p => p.user_info && p.user_info.length > 0)  // 确保有用户信息
				.map(partner => {
					const similarity = calculateJaccardSimilarity(currentFilter.value, partner);
					return { ...partner, similarity };
				})
				.sort((a, b) => b.similarity - a.similarity);
				
			// 获取最匹配的搭子
			const bestMatch = sortedPartners[0];
			if (bestMatch && bestMatch.user_info[0]) {
				const userInfo = bestMatch.user_info[0];
				matchedPartner.value = {
					id: bestMatch.user_id,
					avatar: userInfo.avatar,
					nickname: userInfo.nickname,
					gender: userInfo.gender,
					age: userInfo.age,
					constellation: userInfo.constellation,
					school: userInfo.university, // 注意这里字段名可能不同
					education: userInfo.education,
					major: userInfo.major,
					mbti: userInfo.mbti,
					interests: bestMatch.interests,
					selfintro: bestMatch.selfintro
				};
			}
		}
	} catch (e) {
		console.error('匹配失败:', e);
		uni.showToast({
			title: '匹配失败，请重试',
			icon: 'none'
		});
	}
};

// 关闭筛选条件
const closeFilter = () => {
	showFilter.value = false;
};

// 提交筛选条件
const submitFilter = async (filterData) => {
	try {
		// 1. 验证必需字段
		if (!filterData?.selfintro?.trim()) {
			uni.showToast({
				title: '请填写自我介绍',
				icon: 'none'
			});
			return;
		}
		
		if (!Array.isArray(filterData?.interests) || filterData.interests.length === 0) {
			uni.showToast({
				title: '请至少选择一个兴趣爱好',
				icon: 'none'
			});
			return;
		}

		// 验证所有必需的 require 字段
		if (!filterData.require?.gender || 
			!filterData.require?.age || 
			!filterData.require?.constellation || 
			!filterData.require?.school || 
			!filterData.require?.education || 
			!filterData.require?.major || 
			!filterData.require?.mbti || 
			!Array.isArray(filterData.require?.interests) || 
			filterData.require.interests.length === 0) {
			uni.showToast({
				title: '请完整填写搭子期望信息',
				icon: 'none'
			});
			return;
		}

		const db = uniCloud.database();
		const userId = String(getUserId());

		// 2. 构建数据对象
		const partnerData = {
			user_id: userId,
			selfintro: filterData.selfintro.trim(),
			interests: filterData.interests,
			// 将原来的 require 对象字段展开为顶层字段
			requireGender: filterData.require.gender,
			requireAge: filterData.require.age,
			requireConstellation: filterData.require.constellation,
			requireSchool: filterData.require.school,
			requireEducation: filterData.require.education,
			requireMajor: filterData.require.major,
			requireMbti: filterData.require.mbti,
			requireInterests: filterData.require.interests
		};

		// 3. 查询是否存在记录
		const { data: existingData } = await db.collection('partners')
			.where({
				user_id: userId
			})
			.get();

		let result;
		if (existingData && existingData.length > 0) {
			// 4a. 如果存在记录，只更新数据
			result = await db.collection('partners')
				.where({
					user_id: userId
				})
				.update({
					...partnerData,
					update_time: Date.now()
				});

		} else {
			// 4b. 如果不存在记录，创建新记录
			result = await db.collection('partners')
				.add({
					...partnerData,
					matched_partners: [],
					create_time: Date.now(),
					update_time: Date.now()
				});
		}

		// 5. 处理结果
		if ((existingData && existingData.length > 0 && result.success && result.errCode === 0) || 
			(!existingData && result.success && result.errCode === 0)) {
			currentFilter.value = {
				selfintro: partnerData.selfintro,
				interests: partnerData.interests,
				require: {
					gender: partnerData.requireGender,
					age: partnerData.requireAge,
					constellation: partnerData.requireConstellation,
					school: partnerData.requireSchool,
					education: partnerData.requireEducation,
					major: partnerData.requireMajor,
					mbti: partnerData.requireMbti,
					interests: partnerData.requireInterests
				}
			};
			closeFilter();
			
			// 如果是从开始匹配按钮进入的，保存后自动开始匹配
			if (isAnimating.value) {
				start();
			}

			uni.showToast({
				title: '保存成功',
				icon: 'success'
			});
		} else {
			throw new Error('操作失败，请重试');
		}
	} catch (e) {
		console.error('保存失败:', e);
		uni.showToast({
			title: e.message || '保存失败，请重试',
			icon: 'none',
			duration: 3000
		});
	}
};

// 查看搭子详情
const showPartnerDetail = () => {
	if (matchedPartner.value) {
		showDetailPopup.value = true;
	}
};

// 关闭搭子详情
const closePartnerDetail = () => {
	showDetailPopup.value = false;
};

// 接受匹配
const acceptMatch = async () => {
	if (!matchedPartner.value) return;
	
	try {
		const db = uniCloud.database();
		// 更新当前用户的匹配记录
		await db.collection('partners')
			.where({
				user_id: uni.getStorageSync('uni_id')
			})
			.update({
				matched_partners: db.command.push({
					partner_id: matchedPartner.value.id,
					match_time: new Date()
				})
			});
			
		uni.showToast({
			title: '匹配成功',
			icon: 'success'
		});
		
		// 重置状态
		isAnimating.value = false;
		matchedPartner.value = null;
	} catch (e) {
		console.error(e);
		uni.showToast({
			title: '操作失败，请重试',
			icon: 'none'
		});
	}
};

// 拒绝匹配，重新开始
const rejectMatch = () => {
	matchedPartner.value = null;
	start();
};

// 取消匹配
const cancelMatch = () => {
	// 如果正在显示匹配结果，不要立即取消
	if (matchedPartner.value) {
		return;
	}
	isAnimating.value = false;
	matchedPartner.value = null;
};

// 页面加载时获取用户的筛选条件
onLoad(async () => {
	try {
		const db = uniCloud.database();
		const { data } = await db.collection('partners')
			.where({
				user_id: getUserId()
			})
			.limit(1)
			.get();
			
		if (data && data.length > 0) {
			const partnerData = data[0];
			// 将数据库中的扁平结构转换为组件需要的嵌套结构
			currentFilter.value = {
				selfintro: partnerData.selfintro,
				interests: partnerData.interests,
				require: {
					gender: partnerData.requireGender,
					age: partnerData.requireAge,
					constellation: partnerData.requireConstellation,
					school: partnerData.requireSchool,
					education: partnerData.requireEducation,
					major: partnerData.requireMajor,
					mbti: partnerData.requireMbti,
					interests: partnerData.requireInterests
				}
			};
		}
	} catch (e) {
		console.error('加载筛选条件失败:', e);
	}
});
</script>

<style lang="scss" scoped>
	@keyframes bounce {
		0%, 100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-30rpx);
		}
	}
	
	@keyframes bounce-reverse {
		0%, 100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(30rpx);
		}
	}
	
	.start{
		position: fixed;
		bottom:0;
		left: calc((100vw - 320px)/2);
	}
	.ellipase1{
		position: fixed;
		z-index:0;
		width: 900rpx;
		height: 900rpx;
		right:-450rpx;
		top:-450rpx;
		border-radius: 900rpx;
		background: #FACC5B;
		opacity: 0.5;
		filter: blur(4px);
	}
	.ellipase2{
		position: fixed;
		z-index:0;
		width: 120rpx;
		height: 120rpx;
		left: 140rpx;
		top: 90rpx;
		border-radius: 120rpx;
		background: #F18744;
		opacity: 0.25;
		filter: blur(4px);
		animation: bounce 3s ease-in-out infinite;
	}
	.ellipase3{
		position: fixed;
		z-index:0;
		width: 800rpx;
		height: 800rpx;
		left: -220rpx;
		top: 300rpx;
		border-radius: 800rpx;
		background: #F18744;
		opacity: 0.65;
		filter: blur(4px);
		animation: bounce-reverse 4s ease-in-out infinite;
	}
	.ellipase4{
		position: fixed;
		z-index:0;
		width: 110rpx;
		height: 110rpx;
		left: 120rpx;
		top: 300rpx;
		border-radius: 110rpx;
		background: #FACC5B;
		box-shadow: inset 0px 16px 32px -8px #FFFFFF;
		animation: bounce 3.5s ease-in-out infinite;
	}
	.ellipase5{
		position: fixed;
		z-index:0;
		width: 120rpx;
		height: 120rpx;
		left: 360rpx;
		top: 340rpx;
		border-radius: 120rpx;
		background: #FACC5B;
		box-shadow: inset 0px 16px 32px -8px #FFFFFF;
		animation: bounce-reverse 4.5s ease-in-out infinite;
	}
	.ellipase6{
		position: fixed;
		z-index:0;
		width: 200rpx;
		height: 200rpx;
		left: 320rpx;
		bottom: 100rpx;
		border-radius: 200rpx;
		background: #FACC5B;
		box-shadow: inset 0px 16px 32px -8px #FFFFFF;
		animation: bounce 5s ease-in-out infinite;
	}
	.ellipase7{
		z-index:0;
		position: fixed;
		width: 160rpx;
		height:160rpx;
		left:30rpx;
		top: 550rpx;
		border-radius: 160rpx;
		background: #FACC5B;
		box-shadow: inset 0px 16px 32px -8px #FFFFFF;
		animation: bounce-reverse 3.8s ease-in-out infinite;
	}
	.ellipase8{
		z-index:0;
		position: fixed;
		width: 80rpx;
		height:80rpx;
		right: 400rpx;
		top: 520rpx;
		border-radius: 80rpx;
		background: #FACC5B;
		box-shadow: inset 0px 16px 32px -8px #FFFFFF;
		animation: bounce 4.2s ease-in-out infinite;
	}
	.ellipase9{
		z-index:0;
		position: fixed;
		width: 180rpx;
		height: 180rpx;
		right: 100rpx;
		top: 450rpx;
		border-radius:180rpx;
		background: #FACC5B;
		box-shadow: inset 0px 16px 32px -8px #FFFFFF;
		animation: bounce-reverse 3.3s ease-in-out infinite;
	}
	.ellipase10{
		z-index:0;
		position: fixed;
		width:400rpx;
		height: 400rpx;
		right: -120rpx;
		bottom: 200rpx;
		border-radius: 400rpx;
		background: #F18744;
		opacity: 0.6;
		filter: blur(4px);
		animation: bounce 4.8s ease-in-out infinite;
	}
	.ellipase11{
		z-index:0;
		position: fixed;
		width: 110rpx;
		height: 110rpx;
		left:100rpx;
		bottom: 700rpx;
		border-radius: 110rpx;
		background: #FACC5B;
		box-shadow: inset 0px 16px 32px -8px #FFFFFF;
		animation: bounce-reverse 3.6s ease-in-out infinite;
	}
	.ellipase12{
		z-index:0;
		position: fixed;
		width: 200rpx;
		height: 200rpx;
		left: 120rpx;
		bottom:400rpx;
		border-radius: 200rpx;
		background: #FACC5B;
		box-shadow: inset 0px 16px 32px -8px #FFFFFF;
		animation: bounce 4.4s ease-in-out infinite;
	}
	.ellipase13 {
		z-index: 0;
		position: fixed;
		width: 300rpx;
		height: 300rpx;
		right: 100rpx;
		bottom: 370rpx;
		border-radius: 300rpx;
		background: #FACC5B;
		box-shadow: inset 0px 16px 32px -8px #FFFFFF;
		animation: bounce-reverse 5.2s ease-in-out infinite;
		transform-origin: center center;
		overflow: hidden;
		
		&-active {
			animation: none !important;
			position: fixed;
			animation: moveToCenter 1s cubic-bezier(0.4, 0, 0.2, 1) forwards !important;
		}
	}
	.ellipase14{
		z-index:0;
		position: fixed;
		width: 180rpx;
		height: 180rpx;
		right:-80rpx;
		top: 600rpx;
		border-radius: 180rpx;
		background: #FACC5B;
		opacity: 0.4;
		filter: blur(4px);
		animation: bounce 3.9s ease-in-out infinite;
	}
	.ellipase15{
		z-index:0;
		position: fixed;
		width: 250rpx;
		height: 250rpx;
		right:110rpx;
		top: 650rpx;
		border-radius: 250rpx;
		background: #FACC5B;
		box-shadow: inset 0px 16px 32px -8px #FFFFFF;
		animation: bounce-reverse 4.6s ease-in-out infinite;
	}
	.ellipase16{
		z-index:0;
		position: fixed;
		width: 600rpx;
		height: 600rpx;
		left: -300rpx;
		bottom: -300rpx;
		border-radius: 600rpx;
		background: #FACC5B;
		opacity: 0.43;
		box-shadow: inset 0px 4px 25.9px 65px rgba(255, 255, 255, 0.25);
	}
	.title{
		font-family: 'PingFang SC';
		position: fixed;
		right:15rpx;
		top:45px;
		font-weight: bold;
		font-size: 32px;
		color: #1B0202;
	}
	.description{
		font-family: 'PingFang SC';
		position:fixed;
		right:15rpx;
		top:90px;
		font-weight: normal;
		font-size: 22px;
		color: #1B0202;
	}
	.mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		z-index: 100;
		animation: fadeIn 0.3s ease-in-out forwards;
	}
	
	@keyframes fadeIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}
	
	@keyframes moveToCenter {
		0% {
			right: 100rpx;
			bottom: 370rpx;
			transform: scale(1);
		}
		100% {
			right: 50%;
			bottom: 50%;
			transform: translate(50%, 50%) scale(1.8);
			z-index: 101;
		}
	}

	.matched-partner {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		padding: 20rpx;
		box-sizing: border-box;
		
		&__avatar {
			width: 120rpx;
			height: 120rpx;
			border-radius: 50%;
			margin-bottom: 20rpx;
			border: 4rpx solid #FFFFFF;
		}
		
		&__name {
			font-size: 28rpx;
			color: #333;
			margin-bottom: 20rpx;
			text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
		}
		
		&__actions {
			display: flex;
			gap: 20rpx;
		}
	}

	.action-btn {
		padding: 10rpx 30rpx;
		border-radius: 30rpx;
		font-size: 24rpx;
		border: none;
		
		&--reject {
			background-color: rgba(255, 255, 255, 0.9);
			color: #666;
		}
		
		&--accept {
			background-color: #F18744;
			color: #fff;
		}
	}

	.partner-detail {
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
	}

	.detail-item {
		margin-bottom: 20rpx;
		
		&__label {
			font-size: 28rpx;
			color: #666;
			margin-bottom: 10rpx;
			display: block;
		}
		
		&__value {
			font-size: 28rpx;
			color: #333;
		}
		
		&__tags {
			display: flex;
			flex-wrap: wrap;
			gap: 10rpx;
		}
		
		&__intro {
			font-size: 28rpx;
			color: #333;
			line-height: 1.6;
		}
	}

	.tag {
		padding: 6rpx 16rpx;
		background-color: #f8f8f8;
		border-radius: 6rpx;
		font-size: 24rpx;
		color: #666;
	}
</style>