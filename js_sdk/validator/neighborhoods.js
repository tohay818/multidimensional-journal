// 表单校验规则由 schema2code 生成，不建议直接修改校验规则，而建议通过 schema2code 生成, 详情: https://uniapp.dcloud.net.cn/uniCloud/schema


const validator = {
  "share": {
    "rules": [
      {
        "format": "string"
      }
    ],
    "title": "分享的内容",
    "label": "分享的内容"
  },
  "class": {
    "rules": [
      {
        "range": [
          {
            "text": "校园趣事",
            "value": 0
          },
          {
            "text": "话题讨论",
            "value": 1
          },
          {
            "text": "兴趣专区",
            "value": 2
          }
        ]
      }
    ],
    "title": "分享类型",
    "defaultValue": 0,
    "label": "分享类型"
  }
}

const enumConverter = {
  "class_valuetotext": [
    {
      "text": "校园趣事",
      "value": 0
    },
    {
      "text": "话题讨论",
      "value": 1
    },
    {
      "text": "兴趣专区",
      "value": 2
    }
  ]
}

function filterToWhere(filter, command) {
  let where = {}
  for (let field in filter) {
    let { type, value } = filter[field]
    switch (type) {
      case "search":
        if (typeof value === 'string' && value.length) {
          where[field] = new RegExp(value)
        }
        break;
      case "select":
        if (value.length) {
          let selectValue = []
          for (let s of value) {
            selectValue.push(command.eq(s))
          }
          where[field] = command.or(selectValue)
        }
        break;
      case "range":
        if (value.length) {
          let gt = value[0]
          let lt = value[1]
          where[field] = command.and([command.gte(gt), command.lte(lt)])
        }
        break;
      case "date":
        if (value.length) {
          let [s, e] = value
          let startDate = new Date(s)
          let endDate = new Date(e)
          where[field] = command.and([command.gte(startDate), command.lte(endDate)])
        }
        break;
      case "timestamp":
        if (value.length) {
          let [startDate, endDate] = value
          where[field] = command.and([command.gte(startDate), command.lte(endDate)])
        }
        break;
    }
  }
  return where
}

export { validator, enumConverter, filterToWhere }
