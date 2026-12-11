<template>
	<view class="emotion-picker">
		<view class="emotion-label">情绪标签</view>
		<view class="emotion-tags">
			<view v-for="(tag, index) in emotionTags" :key="index"
				:class="['emotion-tag', { 'selected': selectedTags.includes(tag) }]" @click="toggleTag(tag)">
				{{ tag }}
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: "emotion-picker",
		data() {
			return {
				selectedTags: [],
				emotionTags: ['开心', '快乐', '兴奋', '满足', '感激', '悲伤',
					'沮丧', '焦虑', '烦躁', '愤怒', '平静', '放松',
					'期待', '担心', '困惑', '自豪', '失望', '惊喜',
					'寂寞', '无聊'
				]
			}
		},
		methods: {
			toggleTag(tag) {
				const index = this.selectedTags.indexOf(tag);
				if (index === -1) {
					this.selectedTags.push(tag);
				} else {
					this.selectedTags.splice(index, 1);
				}
				this.$emit('update:modelValue', this.selectedTags);
			},
		}
	}
</script>

<style lang="scss">
	.emotion-picker {
		margin-top: 20rpx;
		
		.emotion-label {
			font-size: 28rpx;
			color: #333;
			margin-bottom: 10rpx;
			font-family: PingFangSC-Regular, PingFang SC;
			font-weight: bold;
			display: block;
		}
		
		.emotion-tags {
			display: flex;
			flex-wrap: wrap;
			gap: 20rpx;
			
			.emotion-tag {
				padding: 10rpx 30rpx;
				background: #f5f5f5;
				border-radius: 30rpx;
				font-size: 28rpx;
				color: #666;
				font-family: PingFangSC-Regular, PingFang SC;
				
				&.selected {
					background: #ffcad4;
					color: #333;
				}
				
				&:active {
					opacity: 0.8;
				}
			}
		}
	}
</style> 