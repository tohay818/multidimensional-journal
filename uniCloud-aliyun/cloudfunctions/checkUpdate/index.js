// 检查更新云函数
module.exports = async function(event, context) {
	const db = uniCloud.database()
	
	try {
		// 获取客户端平台信息
		const platform = event.platform || 'android'
		console.log('检查更新 - 平台:', platform)
		
		// 从数据库获取最新版本信息
		console.log('开始查询数据库...')
		const { data: versions } = await db.collection('app-versions')
			.where({
				platform: platform
			})
			.orderBy('createDate', 'desc') // 按创建时间降序
			.limit(1)
			.get()
		
		console.log('数据库查询结果:', versions)
			
		if (!versions || versions.length === 0) {
			console.log('未找到版本信息')
			return {
				success: false,
				message: '未找到版本信息'
			}
		}
		
		const latestVersion = versions[0]
		console.log('最新版本信息:', latestVersion)
		
		return {
			success: true,
			data: {
				version: latestVersion.version,
				downloadUrl: latestVersion.downloadUrl,
				updateLog: latestVersion.updateLog || '1. 优化用户体验\n2. 修复已知问题',
				forceUpdate: latestVersion.forceUpdate || false
			}
		}
	} catch (e) {
		console.error('检查更新出错:', e)
		return {
			success: false,
			message: '检查更新失败'
		}
	}
} 