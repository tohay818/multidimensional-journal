import { getToken, clearAuth } from './auth.js'

// 创建包装后的数据库操作函数
const createDB = () => {
	const db = uniCloud.databaseForJQL()
	const token = getToken()
	
	if (token) {
		db.setToken(token)
	}
	
	return db
}

// 处理数据库响应
const handleDBResponse = (promise) => {
	return promise.catch(error => {
		if (error.code === 'TOKEN_INVALID' || error.code === 'TOKEN_EXPIRED') {
			clearAuth()
			uni.showToast({
				title: '登录已过期，请重新登录',
				icon: 'none'
			})
			uni.reLaunch({
				url: '/pages/mine/login'
			})
		}
		return Promise.reject(error)
	})
}

// 包装数据库操作
const db = {
	collection: (name) => {
		const collection = createDB().collection(name)
		
		// 包装原始方法，添加错误处理
		const wrapMethod = (method) => {
			return (...args) => handleDBResponse(method.apply(collection, args))
		}
		
		// 包装所有需要的数据库方法
		return {
			where: collection.where.bind(collection),
			field: collection.field.bind(collection),
			limit: collection.limit.bind(collection),
			orderBy: collection.orderBy.bind(collection),
			skip: collection.skip.bind(collection),
			get: wrapMethod(collection.get),
			add: wrapMethod(collection.add),
			update: wrapMethod(collection.update),
			remove: wrapMethod(collection.remove),
			count: wrapMethod(collection.count),
			doc: (docId) => {
				const doc = collection.doc(docId)
				return {
					get: wrapMethod(doc.get),
					update: wrapMethod(doc.update),
					remove: wrapMethod(doc.remove)
				}
			}
		}
	},
	command: uniCloud.databaseForJQL().command
}

export default db 