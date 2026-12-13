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
            <Spin size="large" description="Loading movies..." />
        </div>
    )
}
