<template>
	<view class="partner-history">
		<view class="header">
			<text class="title">历史搭子</text>
			<image src="/static/back1.png" class="back" @click="back"></image>
		</view>
		
		<view class="content">
			<view class="partner-list">
				<view 
					v-for="partner in partners" 
					:key="partner.id"
					class="partner-item"
					@click="showPartnerDetail(partner)"
				>
					<image class="partner-item__avatar" :src="partner.avatar" mode="aspectFill"></image>
					<view class="partner-item__info">
						<text class="partner-item__name">{{ partner.nickname }}</text>
						<view class="partner-item__meta">
							<text>{{ partner.age }}岁</text>
							<text class="separator">·</text>
							<text>{{ partner.gender }}</text>
							<text class="separator">·</text>
							<text>{{ partner.school }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>
		
		<!-- 搭子详情弹窗 -->
		<center-popup :show="showDetail" :maskClick="closeDetail">
			<view class="partner-detail">
				<view class="partner-detail__header">
					<text class="partner-detail__title">搭子详情</text>
					<text class="partner-detail__close" @click="closeDetail">×</text>
				</view>
				<view class="partner-detail__content" v-if="currentPartner">
					<view class="detail-item">
						<text class="detail-item__label">性别</text>
						<text class="detail-item__value">{{ currentPartner.gender }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">年龄</text>
						<text class="detail-item__value">{{ currentPartner.age }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">星座</text>
						<text class="detail-item__value">{{ currentPartner.constellation }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">学校</text>
						<text class="detail-item__value">{{ currentPartner.school }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">学历</text>
						<text class="detail-item__value">{{ currentPartner.education }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">专业</text>
						<text class="detail-item__value">{{ currentPartner.major }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">MBTI</text>
						<text class="detail-item__value">{{ currentPartner.mbti }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">兴趣爱好</text>
						<view class="detail-item__tags">
							<text v-for="tag in currentPartner.interests" :key="tag" class="tag">{{ tag }}</text>
						</view>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">自我介绍</text>
						<text class="detail-item__intro">{{ currentPartner.selfintro }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-item__label">匹配时间</text>
						<text class="detail-item__value">{{ formatDate(currentPartner.match_time) }}</text>
					</view>
				</view>
			</view>
		</center-popup>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const partners = ref([]);
const showDetail = ref(false);
const currentPartner = ref(null);

// 返回
const back = () => uni.navigateBack();

// 格式化日期
const formatDate = (timestamp) => {
	const date = new Date(timestamp);
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

// 显示搭子详情
const showPartnerDetail = (partner) => {
	currentPartner.value = partner;
	showDetail.value = true;
};

// 关闭搭子详情
const closeDetail = () => {
	showDetail.value = false;
	currentPartner.value = null;
};

// 获取历史搭子列表
const getPartnerHistory = async () => {
	try {
		const db = uniCloud.database();
		const { result } = await db.collection('partners')
			.where({
				user_id: uni.getStorageSync('uni_id')
			})
			.field({
				matched_partners: true
			})
			.get();
			
		if (result.data && result.data.length > 0 && result.data[0].matched_partners) {
			const matchedPartners = result.data[0].matched_partners;
			
			// 获取所有搭子的详细信息
			const partnerPromises = matchedPartners.map(async (match) => {
				const partnerData = await db.collection('partners')
					.where({
						user_id: match.partner_id
					})
					.get();
					
				const userData = await db.collection('users')
					.doc(match.partner_id)
					.field({
						avatar: true,
						nickname: true,
						gender: true,
						age: true,
						constellation: true,
						school: true,
						education: true,
						major: true,
						mbti: true
					})
					.get();
					
				const partner = partnerData.result.data[0];
				const user = userData.result.data[0];
				
				return {
					id: match.partner_id,
					match_time: match.match_time,
					avatar: user.avatar,
					nickname: user.nickname,
					gender: user.gender,
					age: user.age,
					constellation: user.constellation,
					school: user.school,
					education: user.education,
					major: user.major,
					mbti: user.mbti,
					interests: partner.interests,
					selfintro: partner.selfintro
				};
			});
			
			partners.value = await Promise.all(partnerPromises);
		}
	} catch (e) {
		console.error(e);
		uni.showToast({
			title: '获取历史记录失败',
			icon: 'none'
		});
	}
};

onMounted(() => {
	getPartnerHistory();
});
</script>

<style lang="scss" scoped>
.partner-history {
	min-height: 100vh;
	background-color: #f8f8f8;
	padding-bottom: env(safe-area-inset-bottom);
}

.header {
	position: relative;
	height: 88rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: #fff;
	padding-top: var(--status-bar-height);
	
	.title {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
	}
	
	.back {
		position: absolute;
		left: 30rpx;
		width: 48rpx;
		height: 48rpx;
	}
}

.content {
	padding: 30rpx;
}

.partner-list {
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 20rpx;
}

.partner-item {
	background-color: #fff;
	border-radius: 12rpx;
	padding: 20rpx;
	display: flex;
	align-items: center;
	
	&__avatar {
		width: 80rpx;
		height: 80rpx;
		border-radius: 50%;
		margin-right: 20rpx;
	}
	
	&__info {
		flex: 1;
		overflow: hidden;
	}
	
	&__name {
		font-size: 28rpx;
		color: #333;
		margin-bottom: 10rpx;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	
	&__meta {
		font-size: 24rpx;
		color: #999;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		
		.separator {
			margin: 0 10rpx;
		}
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