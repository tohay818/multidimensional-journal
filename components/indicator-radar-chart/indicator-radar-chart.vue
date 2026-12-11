<template>
	<view class="indicator-radar-chart">
		<qiun-data-charts 
			type="radar"
			:opts="radarOpts"
			:chartData="radarData"
		/>
	</view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
	record: {
		type: Object,
		default: () => ({
			urgency: 0,
			importance: 0,
			willingness: 0,
			difficulty: 0
		})
	}
})

// 雷达图配置
const radarOpts = {
	padding: [15, 15, 0, 15],
	dataLabel: false,
	legend: {
		show: false
	},
	extra: {
		radar: {
			gridType: 'radar',
			gridColor: '#CCCCCC',
			gridCount: 5,
			labelColor: '#666666',
			max: 5,
			opacity: 0.2,
			area: true
		}
	}
}

// 雷达图数据
const radarData = computed(() => ({
	categories: ['紧急程度', '重要程度', '完成意愿', '完成难度'],
	series: [{
		name: '指标评分',
		data: [
			props.record.urgency_level,
			props.record.importance_level,
			props.record.willingness,
			props.record.difficulty_level
		]
	}]
}))
</script>

<style lang="scss" scoped>
.indicator-radar-chart {
	width: 100%;
	height: 100%;
	display: flex;
	justify-content: center;
	align-items: center;
}
</style> 