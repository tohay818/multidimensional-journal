<template>
	<button class="get-phone-btn" @click="showPopup=true">验证手机号</button>
	<center-popup v-model:show="showPopup">
		<view class="sms-login">
			<view class="phone-input">
				<text class="prefix">+86</text>
				<input 
					type="number" 
					v-model="phone" 
					maxlength="11"
					placeholder="请输入手机号"
					@blur="validatePhone"
				/>
			</view>
			<view class="code-input">
				<input 
					type="number" 
					v-model="code" 
					maxlength="6"
					placeholder="请输入验证码"
				/>
				<button 
					class="send-code-btn" 
					:disabled="!canSendCode || counting" 
					@click="sendCode"
				>
					{{ counting ? `${countdown}s后重试` : '获取验证码' }}
				</button>
			</view>
			<view class="button-group">
				<button class="cancel-btn" @click="closePopup">取消</button>
				<button class="submit-btn" @click="verify">确认</button>
			</view>
		</view>
	</center-popup>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'

const emit = defineEmits(['getPhone'])

const phone = ref('')
const code = ref('')
const counting = ref(false)
const countdown = ref(60)
const timer = ref(null)
const phoneValid = ref(false)
const showPopup = ref(false)
const canSendCode = ref(false)

// 验证手机号
const validatePhone = () => {
	const phoneRegex = /^1[3-9]\d{9}$/
	phoneValid.value = phoneRegex.test(phone.value)
	if (!phoneValid.value && phone.value) {
		uni.showToast({
			title: '请输入正确的手机号',
			icon: 'none'
		})
	}
	return phoneValid.value
}

// 监听 phoneValid 和 counting 的变化来更新 canSendCode
watch([phoneValid, counting], ([newPhoneValid, newCounting]) => {
	canSendCode.value = newPhoneValid && !newCounting
})

// 添加对手机号的实时监听
watch(phone, (newPhone) => {
	const phoneRegex = /^1[3-9]\d{9}$/
	phoneValid.value = phoneRegex.test(newPhone)
	canSendCode.value = phoneValid.value && !counting.value
})

// 发送验证码
const sendCode = async () => {
	if (!validatePhone()) return

	try {
		// 调用发送验证码的云函数
		const result = await uniCloud.callFunction({
			name: 'sendSmsCode',
			data: {
				phone: phone.value
			}
		})

		if (result.result.code === 0) {
			uni.showToast({
				title: '验证码已发送',
				icon: 'success'
			})
			startCountdown()
		} else {
			throw new Error(result.result.message)
		}
	} catch (error) {
		console.error('发送验证码失败:', error)
		uni.showToast({
			title: error.message || '发送失败，请重试',
			icon: 'none'
		})
	}
}

// 开始倒计时
const startCountdown = () => {
	counting.value = true
	countdown.value = 60
	timer.value = setInterval(() => {
		if (countdown.value > 0) {
			countdown.value--
		} else {
			stopCountdown()
		}
	}, 1000)
}

// 停止倒计时
const stopCountdown = () => {
	counting.value = false
	countdown.value = 60
	if (timer.value) {
		clearInterval(timer.value)
		timer.value = null
	}
}

// 验证手机号和验证码
const verify = async () => {
	if (!validatePhone()) return
	
	if (!code.value) {
		uni.showToast({
			title: '请输入验证码',
			icon: 'none'
		})
		return
	}

	try {
		// 调用验证码验证的云函数
		const result = await uniCloud.callFunction({
			name: 'verifySmsCode',
			data: {
				phone: phone.value,
				code: code.value
			}
		})

		if (result.result.code === 0) {
			// 验证成功，触发事件通知父组件
			emit('getPhone', phone.value)
			uni.showToast({
				title: '验证成功',
				icon: 'success'
			})
			// 验证成功后关闭弹窗
			closePopup()
		} else {
			throw new Error(result.result.message)
		}
	} catch (error) {
		console.error('验证失败:', error)
		uni.showToast({
			title: error.message || '验证失败，请重试',
			icon: 'none'
		})
	}
}

const closePopup = () => {
	showPopup.value = false
	// 重置所有状态
	phone.value = ''
	code.value = ''
	phoneValid.value = false
	stopCountdown()
}

// 组件销毁前清除定时器
onBeforeUnmount(() => {
	stopCountdown()
})

defineExpose({
	phone,
	code,
	counting,
	countdown,
	timer,
	phoneValid,
	showPopup,
	canSendCode,
	validatePhone,
	sendCode,
	verify,
	closePopup
})
</script>

<style>
.get-phone-btn {
    flex: 1;
    font-size: 28rpx;
    color: #3dd169;
    background: none;
    padding: 0;
    margin: 0;
    line-height: normal;
}

.get-phone-btn::after {
    border: none;
}

.get-phone-btn:active {
    opacity: 0.7;
}

.sms-login {
	width: 100%;
}

.phone-input, .code-input {
	display: flex;
	align-items: center;
	background: rgba(255, 255, 255, 0.3);
	border-radius: 30rpx;
	padding: 20rpx;
	margin: 20rpx;
}

.prefix {
	color: #666;
	margin-right: 20rpx;
	font-size: 28rpx;
}

input {
	flex: 1;
	font-size: 28rpx;
	color: #333;
}

.send-code-btn {
	font-size: 24rpx;
	color: #3dd169;
	padding: 0 20rpx;
	margin: 0;
	line-height: normal;
}

.send-code-btn[disabled] {
	color: #999;
}

.send-code-btn::after {
	border: none;
}

.button-group {
	display: flex;
	gap: 20rpx;
	margin-top: 40rpx;
}

.cancel-btn, .submit-btn {
	flex: 1;
	height: 80rpx;
	line-height: 80rpx;
	text-align: center;
	border-radius: 40rpx;
	font-size: 28rpx;
	margin:5rpx;
}

.cancel-btn {
	background: rgba(0, 0, 0, 0.05);
	color: #666;
}

.submit-btn {
	background: #3dd169;
	color: #fff;
}

.cancel-btn::after, .submit-btn::after {
	border: none;
}
</style>