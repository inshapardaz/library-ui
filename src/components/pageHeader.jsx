import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Ui library import
import { Anchor, Box, Breadcrumbs, Divider, Flex, Group, Image, rem, Skeleton, Spoiler, Stack, Text, Title } from '@mantine/core';

// Local import
import If from '@/components/if';
import { Icon } from './icon';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import classes from './pageHeader.module.css';
//----------------------------------
export const PageHeaderSkeleton = () => {
    return (<Flex
        mih={50}
        m="md"
        gap="md"
        justify="flex-start"
        align="flex-end"
        direction="row"
        wrap="wrap"
    >
        <Skeleton height={rem(96)} radius="md" />
        <Skeleton height={rem(45)} radius="md" />
        <span style={{ flex: '1' }} />
        <Skeleton height={rem(45)} width={rem(150)} radius="md" />
    </Flex>)
}

//----------------------------------
const PageHeader = ({ title, subTitle, inlineSubTitle = false, details, imageLink, bgImage, defaultIcon, breadcrumbs = [], actions = [], cornerAction }) => {
    const { t } = useTranslation();
    const [imgError, setImgError] = useState(false);
    const [bgImgError, setBgImgError] = useState(false);

    return (<div className={classes.band}>
        <If condition={cornerAction}>
            <Box className={classes.corner}>{cornerAction}</Box>
        </If>
        <Box visibleFrom="sm" className={classes.bgIcon}>
            <If condition={bgImage && !bgImgError} elseChildren={<Icon name={defaultIcon} height={rem(160)} />}>
                <img src={bgImage} alt="" onError={() => setBgImgError(true)} className={classes.bgImage} />
            </If>
        </Box>
        <If condition={breadcrumbs && breadcrumbs.length > 0}>
            <Breadcrumbs className={classes.crumbs}>
                {breadcrumbs.map((item, index) => (
                    <Anchor component={Link} to={item.href} key={`breadcrumb-${index}`} underline="hover" c="dimmed">
                        <Group wrap='nowrap' gap='xs'>
                            <If condition={item.icon}>
                                <Icon name={item.icon} l height={16} />
                            </If>
                            {item.title}
                        </Group>
                    </Anchor>
                ))}
            </Breadcrumbs>
        </If>
        <Flex
            mih={50}
            gap="md"
            justify="flex-start"
            align="flex-end"
            direction="row"
            wrap="wrap"
            style={{ position: 'relative', zIndex: 1 }}
        >
            <If condition={imageLink && !imgError}>
                <Box visibleFrom='sm'>
                    <Image
                        src={imageLink}
                        h={96}
                        w="auto"
                        radius="md"
                        alt={title}
                        fit="contain"
                        onError={() => setImgError(true)}
                    />
                </Box>
            </If>
            <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
                <Group gap="sm" wrap="wrap" align="center">
                    <Title order={2}>{title}</Title>
                    {actions}
                    <If condition={subTitle && inlineSubTitle}>
                        <Box ms="lg">{subTitle}</Box>
                    </If>
                </Group>
                <If condition={subTitle && !inlineSubTitle}>
                    <Title order={4} c="dimmed" fw={400}>{subTitle}</Title>
                </If>
            </Stack>
            <If condition={details}>
                <Box style={{ width: '100%' }}>
                    <Divider />
                    <Spoiler maxHeight={60} showLabel={t('actions.showMore')} hideLabel={t('actions.hide')}>
                        <Text c="dimmed">{details}</Text>
                    </Spoiler>
                </Box>
            </If>
        </Flex>
    </div>);
}

PageHeader.propTypes = {
    title: PropTypes.node,
    subTitle: PropTypes.node,
    inlineSubTitle: PropTypes.bool,
    details: PropTypes.node,
    imageLink: PropTypes.string,
    bgImage: PropTypes.string,
    defaultIcon: PropTypes.string,
    breadcrumbs: PropTypes.arrayOf(PropTypes.shape({
        title: PropTypes.string,
        href: PropTypes.string,
        icon: PropTypes.string,
    })),
    actions: PropTypes.any,
    cornerAction: PropTypes.node,
}

export default PageHeader;