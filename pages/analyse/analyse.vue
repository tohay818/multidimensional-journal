<template>
	<background></background>
	<statusBar>
		<view class="container">
			<!-- 数据分析卡片 -->
			<view class="analysis-card">
				<view class="card-header">
					<view class="time-filter">
						<text class="selected-time">近7天</text>
					</view>
				</view>

				<!-- 图表区域 -->
				<view class="charts-container">
					<!-- 应用使用时长统计 -->
					<view class="chart-item">
						<text class="chart-title">应用使用时长统计</text>
						<view class="chart-content">
							<qiun-data-charts 
								type="pie"
								:opts="chartOpts"
								:chartData="chartData"
							/>
						</view>
					</view>

					<!-- 第二个图表 -->
					<view class="chart-item">
						<text class="chart-title">计划完成情况统计</text>
						<view class="chart-content">
							<qiun-data-charts 
								type="column"
								:opts="planChartOpts"
								:chartData="planChartData"
							/>
						</view>
					</view>
				</view>
			</view>

			<!-- 小维建议卡片 -->
			<view class="suggestion-card">
				<view class="card-header">
					<text class="card-title">小维建议</text>
				</view>
				<view class="chat-container">
					<scroll-view class="message-list" scroll-y="true" :scroll-top="scrollTop">
						<view v-for="(message, index) in messages" :key="index" class="chat-message" :class="{'user-message': message.role === 'user'}">
							<image v-if="message.role === 'assistant'" class="avatar" src="/static/analyse/ai-avatar.svg" mode="aspectFit"></image>
							<view class="message-content">
								<view class="message-bubble">
									<text class="message-text">{{message.content}}</text>
								</view>
								<text class="message-time">{{message.time}}</text>
							</view>
						</view>
					</scroll-view>
					<view class="input-area">
						<input v-model="inputMessage" class="message-input" placeholder="输入你的问题..." @confirm="sendMessage"/>
						<button class="send-btn" @click="sendMessage">发送</button>
					</view>
				</view>
			</view>
		</view>
	</statusBar>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import qiunDataCharts from '@/uni_modules/qiun-data-charts/components/qiun-data-charts/qiun-data-charts.vue';
import { getUserId } from '@/utils/auth.js'
import { DEEPSEEK_API_KEY } from '@/config.js'

// 获取最近7天的日期标签
const getLastSevenDays = () => {
	const days = [];
	for (let i = 6; i >= 0; i--) {
		const date = new Date();
		date.setDate(date.getDate() - i);
		days.push(`${date.getMonth() + 1}/${date.getDate()}`);
	}
	return days;
};

const chartData = ref({
	series: [{
		data: [
			{ name: '微信', value: 120 },
			{ name: '多维账本', value: 90 },
			{ name: '抖音', value: 60 },
			{ name: '知乎', value: 45 },
			{ name: 'QQ', value: 30 },
			{ name: '哔哩哔哩', value: 25 },
			{ name: '网易云音乐', value: 20 },
			{ name: '淘宝', value: 15 },
			{ name: '支付宝', value: 10 },
			{ name: '高德地图', value: 5 }
		]
	}]
});

// 获取计划完成情况数据
const fetchPlanStats = async () => {
	try {
		const db = uniCloud.database()
		const now = new Date()
		const sevenDaysAgo = new Date()
		sevenDaysAgo.setDate(now.getDate() - 6)
		sevenDaysAgo.setHours(0, 0, 0, 0)
		
		const { result } = await db.collection('study_records')
			.where({
				user_id: getUserId(),
				type: '学习计划',
				status: db.command.in([1, 2]), // 1: 已完成, 2: 已延期完成
				complete_time: db.command.gte(sevenDaysAgo.getTime())
			})
			.field({ status: true, complete_time: true, end_time: true })
			.get()
		
		// 初始化每天的数据
		const dailyStats = {}
		getLastSevenDays().forEach(day => {
			dailyStats[day] = {
				onTime: 0,    // 按时完成
				delayed: 0,   // 延期完成
				incomplete: 0  // 未完成
			}
		})
		
		// 统计每天的完成情况
		result.data.forEach(record => {
			const completeDate = new Date(record.complete_time)
			const day = `${completeDate.getMonth() + 1}/${completeDate.getDate()}`
			
			if (dailyStats[day]) {
				if (record.status === 1 && record.complete_time <= record.end_time) {
					dailyStats[day].onTime++
				} else if (record.status === 2 || (record.status === 1 && record.complete_time > record.end_time)) {
					dailyStats[day].delayed++
				}
			}
		})
		
		// 获取未完成的计划
		const { result: incompleteResult } = await db.collection('study_records')
			.where({
				user_id: getUserId(),
				type: '学习计划',
				status: 0,  // 未开始
				end_time: db.command.lte(now.getTime())
			})
			.field({ end_time: true })
			.get()
		
		// 统计未完成的计划
		incompleteResult.data.forEach(record => {
			const endDate = new Date(record.end_time)
			const day = `${endDate.getMonth() + 1}/${endDate.getDate()}`
			if (dailyStats[day]) {
				dailyStats[day].incomplete++
			}
		})
		
		// 更新图表数据
		const days = getLastSevenDays()
		planChartData.value = {
			categories: days,
			series: [
				{
					name: '按时完成',
					data: days.map(day => dailyStats[day].onTime),
					color: '#91cc75'
				},
				{
					name: '延期完成',
					data: days.map(day => dailyStats[day].delayed),
					color: '#fac858'
				},
				{
					name: '未完成',
					data: days.map(day => dailyStats[day].incomplete),
					color: '#ee6666'
				}
			]
		}
	} catch (e) {
		console.error('获取计划统计数据失败:', e)
		uni.showToast({
			title: '获取数据失败',
			icon: 'none'
		})
	}
}

// 初始化计划完成情况数据
const planChartData = ref({
	categories: [],
	series: []
});

// 修改计划完成情况图表配置
const planChartOpts = {
	title: {
		text: '近7天计划完成情况',
		left: 'center'
	},
	legend: {
		bottom: 0
	},
	xAxis: {
		axisLabel: {
			rotate: 0
		}
	},
	yAxis: {
		splitLine: {
			show: true,
			lineStyle: {
				type: 'dashed'
			}
		}
	},
	tooltip: {
		trigger: 'axis',
		formatter: function(params) {
			let result = params[0].axisValue + '<br/>';
			params.forEach(item => {
				result += `${item.seriesName}: ${item.value}个<br/>`;
			});
			return result;
		}
	},
	series: [
		{
			type: 'bar',
			stack: 'total',
			barWidth: '50%',
			label: {
				show: true,
				position: 'inside'
			}
		},
		{
			type: 'bar',
			stack: 'total',
			barWidth: '50%',
			label: {
				show: true,
				position: 'inside'
			}
		},
		{
			type: 'bar',
			stack: 'total',
			barWidth: '50%',
			label: {
				show: true,
				position: 'inside'
			}
		}
	]
};

const chartOpts = {
	title: {
		text: '今日应用使用时长（分钟）',
		left: 'center'
	},
	legend: {
		orient: 'vertical',
		right: 10,
		top: 'center'
	},
	tooltip: {
		trigger: 'item',
		formatter: '{b}: {c} 分钟 ({d}%)'
	},
	series: [{
		type: 'pie',
		radius: ['40%', '70%'],
		label: {
			show: true,
			formatter: '{b}\n{c}分钟'
		},
		itemStyle: {
			borderRadius: 10,
			borderColor: '#fff',
			borderWidth: 2
		}
	}]
};

// 获取入睡时间数据
const fetchSleepStats = async () => {
	try {
		const db = uniCloud.database()
		const now = new Date()
		const sevenDaysAgo = new Date()
		sevenDaysAgo.setDate(now.getDate() - 6)
		sevenDaysAgo.setHours(0, 0, 0, 0)
		
		const { result } = await db.collection('study_records')
			.where({
				user_id: getUserId(),
				type: '睡眠记录',
				create_time: db.command.gte(sevenDaysAgo.getTime())
			})
			.field({ create_time: true })
			.orderBy('create_time', 'asc')
			.get()
		
		// 初始化每天的数据
		const dailyStats = {}
		getLastSevenDays().forEach(day => {
			dailyStats[day] = null
		})
		
		// 处理入睡时间数据
		result.data.forEach(record => {
			const sleepDate = new Date(record.create_time)
			const day = `${sleepDate.getMonth() + 1}/${sleepDate.getDate()}`
			if (dailyStats[day] !== undefined) {
				const hours = sleepDate.getHours()
				const minutes = sleepDate.getMinutes()
				// 转换为小时的小数形式，如 23:30 转为 23.5
				dailyStats[day] = hours + minutes / 60
			}
		})
		
		// 更新图表数据
		const days = getLastSevenDays()
		sleepChartData.value = {
			categories: days,
			series: [
				{
					name: '入睡时间',
					data: days.map(day => dailyStats[day] === null ? '-' : dailyStats[day]),
					color: '#8e44ad',
				},
				{
					name: '建议入睡时间',
					data: days.map(() => 23),
					color: '#ff9800',
					dashed: true
				}
			]
		}
	} catch (e) {
		console.error('获取入睡时间统计数据失败:', e)
		uni.showToast({
			title: '获取数据失败',
			icon: 'none'
		})
	}
}

// 初始化入睡时间数据
const sleepChartData = ref({
	categories: [],
	series: [{
		name: '入睡时间',
		data: [],
		color: '#8e44ad'
	}, {
		name: '建议入睡时间',
		data: [],
		color: '#ff9800',
		dashed: true
	}]
})

// 入睡时间图表配置
const sleepChartOpts = {
	title: {
		text: '入睡时间趋势',
		left: 'center'
	},
	legend: {
		show: true,
		bottom: 0
	},
	xAxis: {
		axisLabel: {
			rotate: 0
		}
	},
	yAxis: {
		splitLine: {
			show: true,
			lineStyle: {
				type: 'dashed'
			}
		},
		axisLabel: {
			formatter: (value) => {
				const hours = Math.floor(value)
				const minutes = Math.round((value - hours) * 60)
				return `${hours}:${minutes.toString().padStart(2, '0')}`
			}
		}
	},
	tooltip: {
		trigger: 'axis',
		formatter: (params) => {
			const value = params[0].value
			if (value === null) return params[0].axisValue + '<br/>未记录'
			const hours = Math.floor(value)
			const minutes = Math.round((value - hours) * 60)
			return `${params[0].axisValue}<br/>入睡时间: ${hours}:${minutes.toString().padStart(2, '0')}`
		}
	},
	extra: {
		line: {
			type: 'straight',
			width: 2
		}
	}
}

// 聊天相关代码
const messages = ref([
  {
    role: 'assistant',
    content: '你好，我是维维，了解你的一切！我会尽我所能给你提供建议！',
    time: new Date().toLocaleTimeString().slice(0,5)
  }
])
const inputMessage = ref('')
const scrollTop = ref(0)
const streamOrNot = ref(false)

const sendMessage = async () => {
  if (!inputMessage.value.trim() || streamOrNot.value) return
  
  // 添加用户消息
  const userMessage = {
    role: 'user',
    content: inputMessage.value,
    time: new Date().toLocaleTimeString().slice(0,5)
  }
  messages.value.push(userMessage)
  inputMessage.value = ''
  
  // 滚动到底部
  scrollToBottom()
  
  try {
    streamOrNot.value = true
    // 添加AI回复占位
    const aiMessage = {
      role: 'assistant',
      content: '请稍等，我正在努力思考......',
      time: new Date().toLocaleTimeString().slice(0,5)
    }
    messages.value.push(aiMessage)
    scrollToBottom()
    
    // 获取系统提示词
    const promptContent = `你的名字是维维。你就叫用户宝宝吧。你知道用户的所有日程信息，包括计划完成情况统计中的所有数据，你需要给用户提一些学习效率方面的建议，同时兼顾用户的情绪（用户的情绪信息假设你也已经通过用户的想法随记内容推断得知）。`
    
    // 发送请求
    uni.request({
      url: 'https://api.deepseek.com/chat/completions',
      data: {
        "messages": [
          {
            "content": promptContent,
            "role": "system"
          },
          ...messages.value.filter(msg => msg.role !== 'assistant' || msg.content !== '请稍等，我正在努力思考......')
        ],
        "model": "deepseek-chat",
        "temperature": 0.7,
        "max_tokens": 1000,
        "stream": true
      },
      header: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
      },
      method: 'POST',
      responseType: 'text',
      success: (res) => {
        if (res.statusCode !== 200) {
          throw new Error(`请求失败: ${res.statusCode}`)
        }
        
        const lines = res.data.split('\n')
        let accumulatedContent = ''
        const result = []
        
        lines.forEach(line => {
          if (!line.startsWith('data: ') || line === 'data: [DONE]') return
          
          try {
            const jsonStr = line.replace('data: ', '')
            const data = JSON.parse(jsonStr)
            const content = data.choices?.[0]?.delta?.content || ''
            
            if (content) {
              accumulatedContent = content
              result.push(accumulatedContent)
            }
          } catch (e) {
            console.error('JSON解析错误:', e)
          }
        })
        
        // 执行流式消息显示
        streamAIMessage(result)
      },
      fail: (err) => {
        console.error('请求失败:', err)
        aiMessage.content = '抱歉，我暂时无法回答你的问题'
        uni.showToast({
          title: '请求失败',
          icon: 'none'
        })
        streamOrNot.value = false
      },
      complete: () => {
        console.log('请求完成')
      }
    })
  } catch (e) {
    console.error('发送消息失败:', e)
    streamOrNot.value = false
    uni.showToast({
      title: '发送失败',
      icon: 'none'
    })
  }
}

const streamAIMessage = content => {
  if (!content.length) return
  streamOrNot.value = true
  let currentIndex = 0
  let accumulatedText = messages.value[messages.value.length - 1].content
  const l = messages.value.length
  
  const timer = setInterval(() => {
    if (currentIndex >= content.length) {
      clearInterval(timer)
      streamOrNot.value = false
      return
    }
    
    if (currentIndex === 0) {
      accumulatedText = content[currentIndex]
      messages.value.splice(l - 1, 1, {
        role: 'assistant',
        content: accumulatedText,
        time: new Date().toLocaleTimeString().slice(0,5)
      })
    } else {
      accumulatedText += content[currentIndex]
      messages.value.splice(l - 1, 1, {
        role: 'assistant',
        content: accumulatedText,
        time: new Date().toLocaleTimeString().slice(0,5)
      })
    }
    
    currentIndex++
    scrollToBottom()
  }, 300)
}

const scrollToBottom = () => {
  setTimeout(() => {
    scrollTop.value = 999999
  }, 100)
}

onMounted(() => {
  fetchPlanStats()
});
</script>

<style lang="scss" scoped>
	.container {
		padding: 30rpx;
	}

	// 数据分析卡片
	.analysis-card {
		background: linear-gradient(135deg, #FFB6C1 0%, #FFC0CB 100%);
		border-radius: 50rpx;
		padding: 20rpx;
		margin-bottom: 30rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
	}

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 20rpx;
	}

	.time-filter {
		display: flex;
		align-items: center;
		background: rgba(255, 255, 255, 0.3);
		padding: 10rpx 20rpx;
		border-radius: 30rpx;

		.selected-time {
			font-size: 28rpx;
			margin-right: 10rpx;
		}

		.arrow {
			font-size: 24rpx;
		}
	}

	.export-btn {
		display: flex;
		align-items: center;
		background: rgba(255, 255, 255, 0.3);
		padding: 10rpx 20rpx;
		border-radius: 30rpx;

		.export-icon {
			width: 32rpx;
			height: 32rpx;
			margin-right: 10rpx;
		}

		text {
			font-size: 28rpx;
		}
	}

	// 图表区域
	.charts-container {
		padding: 20rpx;
	}

	.chart-item {
		background: rgba(255, 255, 255, 0.3);
		border-radius: 30rpx;
		padding: 20rpx;
		margin-bottom: 20rpx;

		.chart-title {
			font-size: 32rpx;
			font-weight: bold;
			margin-bottom: 20rpx;
			display: block;
		}

		.chart-content {
			height: 400rpx;
			display: flex;
			justify-content: center;
			align-items: center;
		}

		.placeholder-chart {
			width: 100%;
			height: 100%;
			background: rgba(255, 255, 255, 0.2);
			border-radius: 20rpx;
		}
	}

	// 小维建议卡片
	.suggestion-card {
		background: linear-gradient(135deg, #B0C4DE 0%, #ADD8E6 100%);
		border-radius: 50rpx;
		padding: 20rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
	}

	.card-title {
		font-size: 36rpx;
		font-weight: bold;
		margin: 20rpx;
		display: block;
	}

	.chat-message {
		display: flex;
		padding: 20rpx;
	}

	.avatar {
		width: 80rpx;
		height: 80rpx;
		border-radius: 40rpx;
		margin-right: 20rpx;
	}

	.message-content {
		flex: 1;
	}

	.message-bubble {
		background: rgba(255, 255, 255, 0.3);
		border-radius: 20rpx;
		padding: 20rpx;
		margin-bottom: 10rpx;
	}

	.message-text {
		font-size: 28rpx;
		line-height: 1.5;
		color: #333;
	}

	.message-time {
		font-size: 24rpx;
		color: #666;
		margin-left: 20rpx;
	}

	/* 新增聊天样式 */
	.chat-container {
	  padding: 20rpx;
	  height: 600rpx;
	}

	.message-list {
	  height: 500rpx;
	  padding-bottom: 20rpx;
	}

	.chat-message {
	  display: flex;
	  margin-bottom: 30rpx;
	  
	  &.user-message {
	    flex-direction: row-reverse;
	    
	    .message-content {
	      align-items: flex-end;
	    }
	    
	    .message-bubble {
	      background: #a0d8ef;
	    }
	  }
	}

	.message-bubble {
	  background: rgba(255, 255, 255, 0.3);
	  border-radius: 20rpx;
	  padding: 20rpx;
	  margin-bottom: 10rpx;
	  max-width: 70%;
	}

	.input-area {
	  display: flex;
	  align-items: center;
	  padding-top: 20rpx;
	  border-top: 1rpx solid #eee;
	}

	.message-input {
	  flex: 1;
	  background: rgba(255, 255, 255, 0.3);
	  border-radius: 30rpx;
	  padding: 20rpx;
	  margin-right: 20rpx;
	}

	.send-btn {
	  background: #a0d8ef;
	  color: white;
	  border-radius: 30rpx;
	  padding: 0 30rpx;
	  height: 80rpx;
	  line-height: 80rpx;
	}
</style>
