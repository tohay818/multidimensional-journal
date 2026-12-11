<template>
	<background></background>
	<statusBar>
		<view class="container">
			<view class="login-card">
				<view class="title">{{isLogin ? '登录' : '注册'}}</view>
				
				<!-- 手机号输入 -->
				<view class="input-group">
					<view class="input-label">手机号</view>
					<view class="input-box">
						<text class="prefix">+86</text>
						<text v-if="phone" class="phone-text">{{phone}}</text>
						<uni-icons v-if="phone" type="refreshempty" size="20" @click="phone=''"></uni-icons>
						<getPhoneNumber v-else @getPhone="getPhone"></getPhoneNumber>
					</view>
				</view>
				
				<!-- 图形验证码 -->
				<view class="input-group" :class="{ 'shake': showCaptchaError }">
					<view class="input-label">图形验证码</view>
					<view class="input-box code-box" :class="{ 'error': showCaptchaError }">
						<input 
							type="text" 
							v-model="captcha" 
							maxlength="4"
							placeholder="验证码"
							@blur="validateCaptchaOnBlur"
						/>
						<canvas 
							class="captcha-canvas" 
							canvas-id="captchaCanvas"
							@click="refreshCaptcha"
						></canvas>
					</view>
					<text v-if="showCaptchaError" class="error-text">{{captchaErrorMsg}}</text>
				</view>
				
				<!-- 密码输入 -->
				<view class="input-group">
					<view class="input-label">密码</view>
					<view class="input-box">
						<input 
							type="password"
							v-model="password" 
							placeholder="请输入密码"
							style="width: 100%;"
						/>
					</view>
					<text v-if="!isLogin && password" class="password-strength">
						密码强度: {{passwordStrength}}
					</text>
				</view>
				
				<!-- 确认密码（仅注册时显示） -->
				<view class="input-group" v-if="!isLogin">
					<view class="input-label">确认密码</view>
					<view class="input-box">
						<input 
							type="password"
							v-model="confirmPassword" 
							placeholder="请再次输入密码"
							style="width: 100%;"
						/>
					</view>
					<text v-if="showPasswordError" class="error-text">两次输入的密码不一致</text>
				</view>
				
				<!-- 隐私政策和服务协议（仅注册时显示） -->
				<view class="agreement-section" v-if="!isLogin">
					<checkbox-group @change="handleAgreementChange">
						<label class="agreement-label">
							<checkbox :checked="hasAgreedToTerms" color="#007AFF" style="transform:scale(0.7)" />
							<text class="agreement-text">我已阅读并同意</text>
							<text class="agreement-link" @click.stop="goToTerms">《服务协议》</text>
							<text class="agreement-text">和</text>
							<text class="agreement-link" @click.stop="goToPrivacy">《隐私政策》</text>
						</label>
					</checkbox-group>
					<text v-if="showAgreementError" class="error-text">请阅读并同意服务协议和隐私政策</text>
				</view>
				
				<!-- 登录/注册按钮 -->
				<button class="submit-btn" :disabled="!canSubmit" @click="handleSubmit">
					{{isLogin ? '登录' : '注册'}}
				</button>
				
				<!-- 切换登录/注册 -->
				<view class="switch-mode" @click="switchMode">
					{{isLogin ? '没有账号？立即注册' : '已有账号？立即登录'}}
				</view>
				
				<!-- 管理员入口 -->
				<view class="admin-entry" @click="showAdminLogin">
					<text class="admin-text">我是管理员</text>
				</view>
			</view>
		</view>
	</statusBar>
</template>

<script setup>
	import { ref, computed, onMounted, watch } from 'vue'
	import { setToken, setUserId, generateToken } from '../../utils/auth.js'
	
	const isLogin = ref(true)
	const phone = ref('')
	const captcha = ref('')
	const password = ref('')
	const confirmPassword = ref('')
	const showPasswordError = ref(false)
	const showCaptchaError = ref(false)
	const captchaErrorMsg = ref('')
	const captchaCode = ref('') // 存储正确的验证码
	const canvasWidth = 200
	const canvasHeight = 60
	
	const getPhone = (e) => {
		phone.value=e;
	}
	
	// 添加隐私政策相关的状态
	const hasAgreedToTerms = ref(false)
	const showAgreementError = ref(false)
	
	// 添加 loading 状态
	const isSubmitting = ref(false)

	// 密码强度检测
	const passwordStrength = computed(() => {
		if (!password.value) return ''
		
		let strength = 0
		if (password.value.length >= 8) {
			if (/[0-9]/.test(password.value)) strength++
			if (/[a-z]/.test(password.value)) strength++
			if (/[A-Z]/.test(password.value)) strength++
			if (/[^0-9a-zA-Z]/.test(password.value)) strength++
		}
		
		switch(strength) {
			case 0:
			case 1:
				return '弱'
			case 2:
				return '中'
			default:
				return '强'
		}
	})
	
	// 密码验证
	watch([password, confirmPassword], () => {
		if (!isLogin.value && confirmPassword.value) {
			showPasswordError.value = password.value !== confirmPassword.value
		} else {
			showPasswordError.value = false
		}
	})
	
	// 处理协议同意状态变化
	const handleAgreementChange = (e) => {
		hasAgreedToTerms.value = e.detail.value.length > 0
		if (hasAgreedToTerms.value) {
			showAgreementError.value = false
		}
	}
	
	// 跳转到服务协议页面
	const goToTerms = () => {
		uni.navigateTo({
			url: '/pages/agreement/terms-service'
		})
	}
	
	// 跳转到隐私政策页面
	const goToPrivacy = () => {
		uni.navigateTo({
			url: '/pages/agreement/privacy-policy'
		})
	}
	
	// 修改提交按钮状态计算
	const canSubmit = computed(() => {
		const baseConditions = phone.value && 
							 captcha.value && 
							 !showCaptchaError.value && 
							 password.value
		
		if (isLogin.value) {
			return baseConditions
		} else {
			return baseConditions && 
				   confirmPassword.value && 
				   !showPasswordError.value && 
				   hasAgreedToTerms.value
		}
	})
	
	// 修改提交处理函数
	const handleSubmit = async () => {
		if (isSubmitting.value) return
		
		try {
			if (!isLogin.value && !hasAgreedToTerms.value) {
				showAgreementError.value = true
				return
			}
			
			isSubmitting.value = true
			
			// 验证图形验证码
			if (captcha.value.toLowerCase() !== captchaCode.value.toLowerCase()) {
				showCaptchaError.value = true
				captchaErrorMsg.value = '验证码错误'
				refreshCaptcha()
				return
			}
			
			const db = uniCloud.databaseForJQL()
			
			if (isLogin.value) {
				// 登录逻辑
				const { data } = await db.collection('users')
					.where({
						phone: phone.value,
						password: password.value
					})
					.limit(1)
					.get()
				
				if (data && data.length > 0) {
					const user = data[0]
					setUserId(user._id)
					const { token, tokenExpireTime } = generateToken()
					
					// 更新用户的token和登录状态
					await db.collection('users')
						.doc(user._id)
						.update({
							loginStatus: true,
							token: token,
							tokenExpireTime: tokenExpireTime
						})
					
					// 保存登录信息
					setToken(token)
					uni.setStorageSync('userInfo', user)
					
					uni.showToast({
						title: '登录成功',
						icon: 'success'
					})
					
					// 延迟跳转，让用户看到提示
					setTimeout(() => {
						uni.switchTab({
							url: '/pages/mine/mine'
						})
					}, 1500)
				} else {
					uni.showToast({
						title: '手机号或密码错误',
						icon: 'none'
					})
				}
			} else {
				// 注册逻辑
				// 先检查手机号是否已注册
				const { data } = await db.collection('users')
					.where({
						phone: phone.value
					})
					.get()
				
				if (data && data.length > 0) {
					uni.showToast({
						title: '该手机号已注册',
						icon: 'none'
					})
					return
				}
				
				// 创建新用户
				const { token, tokenExpireTime } = generateToken()
				
				const { id } = await db.collection('users')
					.add({
						phone: phone.value,
						password: password.value,
						loginStatus: true,
						token: token,
						tokenExpireTime: tokenExpireTime,
						createTime: Date.now(),
						points: 0,
						hasCompletedProfile: false,
						avatar: '/static/mine/default.svg',
						nickname: '',
						gender: '',
						birthday: '',
						age: 0,
						constellation: '',
						education: '',
						grade: '',
						major: '',
						university: '',
						mbti: '',
						motto: ''
					})
				
				// 保存登录信息
				setToken(token)
				setUserId(id)
				
				uni.showToast({
					title: '注册并登录成功',
					icon: 'success'
				})
				
				// 延迟跳转，让用户看到提示
				setTimeout(() => {
					uni.reLaunch({
						url:'/pages/mine/info'
					})
				}, 1500)
			}
		} catch (e) {
			console.error(e)
			uni.showToast({
				title: isLogin.value ? '登录失败' : '注册失败',
				icon: 'none'
			})
		} finally {
			isSubmitting.value = false
		}
	}
	
	// 生成随机颜色
	const randomColor = (min, max) => {
		const r = Math.floor(Math.random() * (max - min + 1) + min)
		const g = Math.floor(Math.random() * (max - min + 1) + min)
		const b = Math.floor(Math.random() * (max - min + 1) + min)
		return `rgb(${r},${g},${b})`
	}
	
	// 生成随机验证码
	const generateCode = () => {
		// 移除容易混淆的字符 l, I
		const chars = '0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNOPQRSTUVWXYZ'
		let code = ''
		for (let i = 0; i < 4; i++) {
			code += chars[Math.floor(Math.random() * chars.length)]
		}
		return code
	}
	
	// 绘制验证码
	const drawCaptcha = () => {
		const ctx = uni.createCanvasContext('captchaCanvas')
		
		// 生成新的验证码
		captchaCode.value = generateCode()
		
		// 填充背景
		ctx.fillStyle = '#fff'
		ctx.fillRect(0, 0, canvasWidth, canvasHeight)
		
		// 绘制干扰线
		for (let i = 0; i < 4; i++) { // 增加干扰线数量
			ctx.beginPath()
			ctx.lineWidth = Math.random() * 2 + 2 // 增加线条粗细
			ctx.strokeStyle = randomColor(100, 200) // 调整颜色范围
			
			// 使用贝塞尔曲线绘制干扰线
			const startX = Math.random() * canvasWidth * 0.2
			const startY = Math.random() * canvasHeight
			const endX = canvasWidth * (0.8 + Math.random() * 0.2)
			const endY = Math.random() * canvasHeight
			
			const cp1x = canvasWidth * (0.2 + Math.random() * 0.3)
			const cp1y = Math.random() * canvasHeight
			const cp2x = canvasWidth * (0.5 + Math.random() * 0.3)
			const cp2y = Math.random() * canvasHeight
			
			ctx.moveTo(startX, startY)
			ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY)
			ctx.stroke()
		}
		
		// 绘制文字
		ctx.textBaseline = 'middle'
		ctx.font = 'bold 38px Arial'
		
		// 随机旋转和位置绘制每个字符
		for (let i = 0; i < captchaCode.value.length; i++) {
			const x = canvasWidth / 5 * (i + 1)
			const y = canvasHeight / 2
			const char = captchaCode.value[i]
			
			ctx.setTransform(1, 0, 0, 1, 0, 0)
			ctx.translate(x, y)
			ctx.rotate((Math.random() - 0.5) * 0.4)
			
			ctx.fillStyle = randomColor(50, 160)
			ctx.fillText(char, -15, 0)
		}
		
		// 添加干扰点
		for (let i = 0; i < 20; i++) {
			ctx.beginPath()
			ctx.fillStyle = randomColor(0, 255)
			ctx.arc(Math.random() * canvasWidth, Math.random() * canvasHeight, 1.5, 0, 2 * Math.PI)
			ctx.fill()
		}
		
		ctx.draw()
	}
	
	// 验证码验证（失去焦点时）
	const validateCaptchaOnBlur = () => {
		if (!captcha.value) {
			showCaptchaError.value = true
			captchaErrorMsg.value = '请输入验证码'
		} else if (captcha.value.length < 4) {
			showCaptchaError.value = true
			captchaErrorMsg.value = '请输入完整的验证码'
		} else if (!isCaptchaValid(captcha.value, captchaCode.value)) {
			showCaptchaError.value = true
			captchaErrorMsg.value = '验证码不正确'
		} else {
			showCaptchaError.value = false
			captchaErrorMsg.value = ''
		}
	}
	
	// 验证码实时验证
	watch(captcha, (newValue) => {
		if (!newValue) {
			showCaptchaError.value = false
			captchaErrorMsg.value = ''
		} else if (newValue.length === 4) {
			if (!isCaptchaValid(newValue, captchaCode.value)) {
				showCaptchaError.value = true
				captchaErrorMsg.value = '验证码不正确'
			} else {
				showCaptchaError.value = false
				captchaErrorMsg.value = ''
			}
		} else {
			showCaptchaError.value = false
			captchaErrorMsg.value = ''
		}
	})
	
	// 验证码验证函数，处理l和I的互换
	const isCaptchaValid = (input, code) => {
		return input.toLowerCase() === code.toLowerCase()
	}
	
	// 刷新验证码
	const refreshCaptcha = () => {
		drawCaptcha()
	}
	
	// 切换登录/注册模式
	const switchMode = () => {
		isLogin.value = !isLogin.value
		phone.value = ''
		captcha.value = ''
		password.value = ''
		confirmPassword.value = ''
		showPasswordError.value = false
		showCaptchaError.value = false
		captchaErrorMsg.value = ''
		hasAgreedToTerms.value = false
		showAgreementError.value = false
		refreshCaptcha()
	}
	
	// 获取设备ID
	const getDeviceId = () => {
		// #ifdef APP-PLUS
		const deviceInfo = plus.device
		return deviceInfo.uuid
		// #endif
		
		// #ifdef H5
		let deviceId = uni.getStorageSync('deviceId')
		if (!deviceId) {
			deviceId = 'H5_' + Math.random().toString(36).substring(2) + Date.now().toString(36)
			uni.setStorageSync('deviceId', deviceId)
		}
		return deviceId
		// #endif
		
		// #ifdef MP-WEIXIN
		return 'MP_' + Math.random().toString(36).substring(2) + Date.now().toString(36)
		// #endif
	}
	
	// 显示管理员登录对话框
	const showAdminLogin = () => {
		uni.showModal({
			title: '管理员登录',
			placeholderText: '请输入管理员口令',
			editable: true,
			success: async (res) => {
				if (res.confirm && res.content) {
					try {
						const db = uniCloud.databaseForJQL()
						
						// 根据口令查找管理员账号
						const { data: authData } = await db.collection('admin_auth')
							.where({
								password: res.content,
								status: 1
							})
							.get()
						
						if (authData && authData.length > 0) {
							// 设置手机号为管理员账号
							phone.value = authData[0].admin_id
							
							// 禁用该管理员账号
							await db.collection('admin_auth')
								.doc(authData[0]._id)
								.update({
									status: 0,
									last_login_time: new Date().getTime(),
									update_time: new Date().getTime()
								})
							
							// 提示用户继续完成登录
							uni.showToast({
								title: isLogin.value ? '请完成登录' : '请完成注册',
								icon: 'none'
							})
						} else {
							uni.showToast({
								title: '管理员口令错误或已被使用',
								icon: 'none'
							})
						}
					} catch (err) {
						console.error(err)
						uni.showToast({
							title: '验证管理员口令失败',
							icon: 'none'
						})
					}
				}
			}
		})
	}
	
	// 组件挂载时生成验证码
	onMounted(() => {
		drawCaptcha()
	})
</script>

<style lang="scss" scoped>
	.container {
		padding: 30rpx;
	}
	
	.login-card {
		background: linear-gradient(135deg, #FFB6C1 0%, #FFC0CB 100%);
		border-radius: 50rpx;
		padding: 40rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
	}
	
	.title {
		font-size: 40rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 60rpx;
		text-align: center;
	}
	
	.input-group {
		margin-bottom: 40rpx;
		
		&.shake {
			animation: shake 0.5s ease-in-out;
		}
	}
	
	@keyframes shake {
		0%, 100% { transform: translateX(0); }
		25% { transform: translateX(-10rpx); }
		75% { transform: translateX(10rpx); }
	}
	
	.input-label {
		font-size: 28rpx;
		color: #333;
		margin-bottom: 20rpx;
	}
	
	.input-box {
		background: rgba(255, 255, 255, 0.3);
		border-radius: 30rpx;
		padding: 20rpx;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		width:100%;
		&.error {
			border: 2rpx solid #FF6B6B;
		}
		
		.prefix {
			color: #666;
			margin-right: 20rpx;
			font-size: 28rpx;
		}
		
		.phone-text {
			flex: 1;
			font-size: 28rpx;
			color: #333;
		}
		
		.get-phone-btn {
			flex: 1;
			font-size: 28rpx;
			color: #3dd169;
			background: none;
			padding: 0;
			margin: 0;
			line-height: normal;
			
			&::after {
				border: none;
			}
			
			&:active {
				opacity: 0.7;
			}
		}
	}
	
	.code-box {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 20rpx;
		
		input {
			flex: 1;
			min-width: 0; // 防止input超出容器
		}
		
		.captcha-canvas {
			background: #FFF;
			border-radius: 10rpx;
			height: 60px;
			width: 200px;
			flex-shrink: 0;
		}
	}
	
	.error-text {
		color: #FF6B6B;
		font-size: 24rpx;
		margin-top: 10rpx;
	}
	
	.password-strength {
		font-size: 24rpx;
		color: #666;
		margin-top: 10rpx;
	}
	
	.submit-btn {
		width: 100%;
		height: 88rpx;
		background: #FF6B6B;
		border-radius: 44rpx;
		color: #FFF;
		font-size: 32rpx;
		font-weight: bold;
		margin: 60rpx 0 30rpx;
		
		&:disabled {
			opacity: 0.5;
		}
	}
	
	.switch-mode {
		text-align: center;
		font-size: 28rpx;
		color: #666;
		padding: 20rpx;
		margin: 0 auto;
		width: fit-content;
		position: relative;
		
		&::after {
			content: '';
			position: absolute;
			bottom: 15rpx;
			left: 20rpx;
			right: 20rpx;
			height: 2rpx;
			background-color: #666;
			opacity: 0.8;
		}
		
		&:active {
			opacity: 0.7;
		}
	}
	
	// 添加协议相关样式
	.agreement-section {
		margin-top: 30rpx;
	}
	
	.agreement-label {
		display: flex;
		align-items: center;
		font-size: 24rpx;
	}
	
	.agreement-text {
		color: #666;
	}
	
	.agreement-link {
		color: #3dd169;
		margin: 0 4rpx;
	}
	
	.admin-entry {
		position: absolute;
		bottom: 40rpx;
		right: 40rpx;
		padding: 20rpx;
		
		.admin-text {
			font-size: 24rpx;
			color: #999;
			text-decoration: underline;
		}
		
		&:active {
			opacity: 0.7;
		}
	}
</style> 