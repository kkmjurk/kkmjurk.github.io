import { Spin } from 'antd'

export default function Loading() {
    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '300px',
            }}
        >
            <Spin size="large" tip="Loading movies..." />
        </div>
    )
}
