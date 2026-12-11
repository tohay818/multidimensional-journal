// Token 相关的工具函数
const TOKEN_KEY = 'token'
const USER_ID_KEY = 'userId'

// 获取 token
export const getToken = () => {
	return uni.getStorageSync(TOKEN_KEY)
}

// 设置 token
export const setToken = (token) => {
	uni.setStorageSync(TOKEN_KEY, token)
}

// 移除 token
export const removeToken = () => {
	uni.removeStorageSync(TOKEN_KEY)
}

// 获取用户ID
export const getUserId = () => {
	return uni.getStorageSync(USER_ID_KEY)
}

// 设置用户ID
export const setUserId = (userId) => {
	uni.setStorageSync(USER_ID_KEY, userId)
}

// 移除用户ID
export const removeUserId = () => {
	uni.removeStorageSync(USER_ID_KEY)
}

// 清除所有认证信息
export const clearAuth = () => {
	removeToken()
	removeUserId()
	uni.removeStorageSync('userInfo')  // 同时清除用户信息
}

// 检查是否已登录
export const checkAuth = () => {
	const token = getToken()
	const userId = getUserId()
	return !!(token && userId)
}

// 生成临时token（用于本地测试，实际应该由服务器生成）
export const generateToken = (userId) => {
	const token = `${userId}_${Date.now()}_${Math.random().toString(36).substr(2)}`
	const tokenExpireTime = Date.now() + 7 * 24 * 60 * 60 * 1000  // 7天后过期
	return {
		token,
		tokenExpireTime
	}
}